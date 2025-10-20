import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../stores/store';
import type { User } from '../../types/user';
import { getAllUsers } from '../../components/features/admin/Users/services/userService';

type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

interface UserDashboardState {
  users: User[];
  status: RequestStatus;
  error: string | null;
}

const initialState: UserDashboardState = {
  users: [],
  status: 'idle',
  error: null,
};

export const fetchDashboardUsers = createAsyncThunk<User[], void, { rejectValue: string }>(
  'userDashboard/fetchDashboardUsers',
  async (_, { rejectWithValue }) => {
    try {
      const users = await getAllUsers();
      return users;
    } catch (_error) {
      return rejectWithValue('Khong the tai danh sach nguoi dung. Vui long thu lai.');
    }
  }
);

const dashboardSlice = createSlice({
  name: 'userDashboard',
  initialState,
  reducers: {
    resetDashboardState: (state) => {
      state.users = [];
      state.status = 'idle';
      state.error = null;
    },
    updateUserStatus: (
      state,
      action: PayloadAction<{ userId: string; action: 'lock' | 'unlock' }>
    ) => {
      const target = state.users.find((user) => user.id === action.payload.userId);
      if (!target) return;
      target.status = action.payload.action === 'lock' ? 'Deactivate' : 'Active';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardUsers.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchDashboardUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.users = action.payload;
        state.error = null;
      })
      .addCase(fetchDashboardUsers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Da co loi xay ra.';
      });
  },
});

export const { resetDashboardState, updateUserStatus } = dashboardSlice.actions;

export const selectDashboardUsers = (state: RootState): User[] => state.userDashboard.users;
export const selectDashboardStatus = (state: RootState): RequestStatus => state.userDashboard.status;
export const selectDashboardError = (state: RootState): string | null =>
  state.userDashboard.error;

export default dashboardSlice.reducer;
