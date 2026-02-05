// slices/sessionsSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentSession: null, // stores the active "enroute" session
};

const sessionsSlice = createSlice({
  name: 'sessions',
  initialState,
  reducers: {
    // set the current enroute session
    setCurrentSession: (state, action) => {
      state.currentSession = action.payload;
    },

    // clear the current session (when completed or canceled)
    clearCurrentSession: (state) => {
      state.currentSession = null;
    },
  },
});

export const { setCurrentSession, clearCurrentSession } = sessionsSlice.actions;

export default sessionsSlice.reducer;
