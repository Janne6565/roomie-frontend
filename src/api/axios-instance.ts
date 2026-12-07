import axios, { type AxiosError, type AxiosRequestConfig } from "axios";
import { store } from "@/store";
import { signedOut, tokenReceived } from "@/store/authSlice";

export const http = axios.create({ withCredentials: true });

http.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken;
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

let refreshing: Promise<string | null> | null = null;

/**
 * Exchanges the httpOnly refresh cookie for an access token. Single-flight: parallel 401s share
 * one refresh instead of racing each other.
 */
export function refreshAccessToken(): Promise<string | null> {
  refreshing ??= axios
    .post<{ accessToken: string }>("/api/v1/auth/refresh", null, { withCredentials: true })
    .then((response) => {
      store.dispatch(tokenReceived(response.data.accessToken));
      return response.data.accessToken;
    })
    .catch(() => {
      store.dispatch(signedOut());
      return null;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

http.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as (AxiosRequestConfig & { _retried?: boolean }) | undefined;
  const isAuthCall = config?.url?.startsWith("/api/v1/auth/") ?? false;
  if (error.response?.status === 401 && config && !config._retried && !isAuthCall) {
    config._retried = true;
    const token = await refreshAccessToken();
    if (token) return http(config);
  }
  throw error;
});

/** The mutator Orval injects into every generated call. */
export const customInstance = <T>(config: AxiosRequestConfig, options?: AxiosRequestConfig): Promise<T> =>
  http({ ...config, ...options }).then((response) => response.data as T);

export type ErrorType<E> = AxiosError<E>;
export type BodyType<B> = B;
