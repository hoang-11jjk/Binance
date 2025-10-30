import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { getDashboardStats, type DashboardStats } from '../../components/features/admin/Dashboard/services/DashboardService';
import type { RootState } from '../../stores/store';

export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface AdminDashboardState {
  stats: DashboardStats | null;
  status: RequestStatus;
  error: string | null;
}

const initialState: AdminDashboardState = {
  stats: null,
  status: 'idle',
  error: null,
};

// Async thunk để fetch dashboard stats
export const fetchDashboardStats = createAsyncThunk<
  DashboardStats,
  void,
  { rejectValue: string }
>(
  'adminDashboard/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const data = await getDashboardStats();
      return data;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to fetch dashboard stats'
      );
    }
  }
);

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
      state.stats = null;
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.stats = action.payload;
        state.error = null;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to fetch stats';
      });
  },
});

export const {
  setAdminDashboardStatus,
  setAdminDashboardError,
  resetAdminDashboardState,
} = adminDashboardSlice.actions;

// Selectors
export const selectDashboardStats = (state: RootState) => state.adminDashboard.stats;
export const selectDashboardStatus = (state: RootState) => state.adminDashboard.status;
export const selectDashboardError = (state: RootState) => state.adminDashboard.error;

export default adminDashboardSlice.reducer;
