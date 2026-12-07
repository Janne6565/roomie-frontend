import { configureStore } from "@reduxjs/toolkit";
import { authReducer } from "./authSlice";
import { editorReducer } from "./editorSlice";
import { syncReducer } from "./syncSlice";
import { uiReducer } from "./uiSlice";

export const store = configureStore({
  reducer: { auth: authReducer, ui: uiReducer, sync: syncReducer, editor: editorReducer },
  // Plans are plain frozen JSON; the checks walk the whole plan on every pointer move.
  middleware: (getDefault) => getDefault({ serializableCheck: false, immutableCheck: false }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
