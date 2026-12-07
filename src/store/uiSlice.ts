import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type ThemePreference = "light" | "dark" | "system";

export type ToastKind = "success" | "error" | "info" | "offline";

export interface Toast {
  readonly id: number;
  readonly kind: ToastKind;
  /** i18n key under `toast.` */
  readonly message: string;
  readonly values?: Record<string, string | number>;
  /** An action button; the handler is looked up by `action` in the toast host. */
  readonly action?: "undo" | "retry";
}

export interface UiState {
  readonly theme: ThemePreference;
  readonly toasts: readonly Toast[];
  readonly online: boolean;
}

const THEME_KEY = "roomie-theme";

function storedTheme(): ThemePreference {
  const value = globalThis.localStorage?.getItem(THEME_KEY);
  return value === "light" || value === "dark" ? value : "system";
}

const initialState: UiState = {
  theme: storedTheme(),
  toasts: [],
  online: globalThis.navigator?.onLine ?? true,
};

let nextToast = 1;

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    themeChanged(state, action: PayloadAction<ThemePreference>) {
      state.theme = action.payload;
      globalThis.localStorage?.setItem(THEME_KEY, action.payload);
    },
    toastShown: {
      reducer(state, action: PayloadAction<Toast>) {
        state.toasts = [
          ...state.toasts.filter((t) => t.message !== action.payload.message),
          action.payload,
        ].slice(-3);
      },
      prepare(toast: Omit<Toast, "id">) {
        return { payload: { ...toast, id: nextToast++ } };
      },
    },
    toastDismissed(state, action: PayloadAction<number>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    onlineChanged(state, action: PayloadAction<boolean>) {
      state.online = action.payload;
    },
  },
});

export const { themeChanged, toastShown, toastDismissed, onlineChanged } = uiSlice.actions;
export const uiReducer = uiSlice.reducer;
