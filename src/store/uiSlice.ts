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
  readonly action?: "undo" | "retry" | "restore" | "open";
}

export interface UiState {
  readonly theme: ThemePreference;
  readonly toasts: readonly Toast[];
  readonly online: boolean;
  /** The apartment whose share dialog is open; opened from the editor, the list and the invite page. */
  readonly sharing: string | null;
  /** The shared apartment the user is about to leave. */
  readonly leaving: string | null;
  /** The diagnostics consent dialog, opened from the account menu. */
  readonly diagnosticsOpen: boolean;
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
  sharing: null,
  leaving: null,
  diagnosticsOpen: false,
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
    shareOpened(state, action: PayloadAction<string | null>) {
      state.sharing = action.payload;
    },
    diagnosticsOpened(state, action: PayloadAction<boolean>) {
      state.diagnosticsOpen = action.payload;
    },
    leaveOpened(state, action: PayloadAction<string | null>) {
      state.leaving = action.payload;
    },
  },
});

export const {
  themeChanged,
  toastShown,
  toastDismissed,
  onlineChanged,
  shareOpened,
  leaveOpened,
  diagnosticsOpened,
} = uiSlice.actions;
export const uiReducer = uiSlice.reducer;
