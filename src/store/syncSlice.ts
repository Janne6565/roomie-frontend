import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface SyncState {
  readonly status: "idle" | "syncing" | "failed";
  /** Epoch millis of the last completed round. */
  readonly lastSyncedAt: number | null;
}

const initialState: SyncState = { status: "idle", lastSyncedAt: null };

const syncSlice = createSlice({
  name: "sync",
  initialState,
  reducers: {
    syncStarted(state) {
      state.status = "syncing";
    },
    syncFinished(state, action: PayloadAction<number>) {
      state.status = "idle";
      state.lastSyncedAt = action.payload;
    },
    syncFailed(state) {
      state.status = "failed";
    },
  },
});

export const { syncStarted, syncFinished, syncFailed } = syncSlice.actions;
export const syncReducer = syncSlice.reducer;
