import { createSlice } from "@reduxjs/toolkit";

const networkSlice = createSlice({
  name: "network",
  initialState: {
    socketStatus: "IDLE"
  },
  reducers: {
    setSockeStatus: (state, action) => {
      state.socketStatus = action.payload;
    },
    setLatency: (state, action) => {
      state.latency = action.payload;
    },
  },
});

export const { setSockeStatus, setLatency } = networkSlice.actions;

export default networkSlice.reducer;
