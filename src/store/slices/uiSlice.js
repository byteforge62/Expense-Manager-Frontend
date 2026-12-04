import { createSlice } from "@reduxjs/toolkit";

// Loading state for the login and signup buttons; page loading uses skeletons.
const initialState = {
  loadingCount: 0, // in-flight API calls, so parallel requests don't clear early
  isLoading: false,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    startLoading: (state) => {
      state.loadingCount += 1;
      state.isLoading = true;
    },
    stopLoading: (state) => {
      state.loadingCount = Math.max(0, state.loadingCount - 1);
      state.isLoading = state.loadingCount > 0;
    },
  },
});

export const { startLoading, stopLoading } = uiSlice.actions;

/* Primitive only: a component reading this re-renders on the boolean, not on
   every counter move. */
export const selectIsLoading = (state) => state.ui?.isLoading ?? false;

export default uiSlice.reducer;
