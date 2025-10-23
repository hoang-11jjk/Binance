import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface AdminDashboardState {
  status: RequestStatus;
  error: string | null;
}

const initialState: AdminDashboardState = {
  status: 'idle',
  error: null,
};

const adminDashboardSlice = createSlice({
  name: 'adminDashboard',
  initialState,
  reducers: {
    setAdminDashboardStatus: (state, action: PayloadAction<RequestStatus>) => {
      state.status = action.payload;
      if (action.payload !== 'failed') {
        state.error = null;
      }
    },
    setAdminDashboardError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      if (action.payload) {
        state.status = 'failed';
      }
    },
    resetAdminDashboardState: (state) => {
      state.status = 'idle';
      state.error = null;
    },
  },
});

export const {
  setAdminDashboardStatus,
  setAdminDashboardError,
  resetAdminDashboardState,
} = adminDashboardSlice.actions;

export default adminDashboardSlice.reducer;
