import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { decodeToken, type TokenClaims } from "@/lib/token";

/**
 * The access token lives only in memory. "unknown" until the first refresh-cookie exchange has
 * answered, so pages whose answer depends on the viewer can wait instead of guessing.
 */
export interface AuthState {
  readonly status: "unknown" | "anonymous" | "authenticated";
  readonly accessToken: string | null;
  readonly claims: TokenClaims | null;
}

const initialState: AuthState = { status: "unknown", accessToken: null, claims: null };
const anonymous: AuthState = { status: "anonymous", accessToken: null, claims: null };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    tokenReceived(_state, action: PayloadAction<string>): AuthState {
      const claims = decodeToken(action.payload);
      if (!claims) return anonymous;
      return { status: "authenticated", accessToken: action.payload, claims };
    },
    signedOut(): AuthState {
      return anonymous;
    },
  },
});

export const { tokenReceived, signedOut } = authSlice.actions;
export const authReducer = authSlice.reducer;
