import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../../stores/store';
import type { User } from '../../types/user';
import {
  getAllUsers,
  updateUserStatus as updateUserStatusRequest,
} from '../../components/features/admin/Users/services/userService';

type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

interface UserState {
  users: User[];
  status: RequestStatus;
  error: string | null;
}

const initialState: UserState = {
  users: [],
  status: 'idle',
  error: null,
};

export const fetchUsers = createAsyncThunk<User[], void, { rejectValue: string }>(
  'userDashboard/fetchUsers',
  async (_, { rejectWithValue }) => {
    try {
      const users = await getAllUsers();
      return users;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (_error) {
      return rejectWithValue('Khong the tai danh sach nguoi dung. Vui long thu lai.');
    }
  }
);

export const updateUserStatus = createAsyncThunk<
  User,
  { userId: string; action: 'lock' | 'unlock' },
  { rejectValue: string }
>('userDashboard/updateUserStatus', async ({ userId, action }, { rejectWithValue }) => {
  try {
    const updatedUser = await updateUserStatusRequest(userId, action === 'unlock');
    return updatedUser;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (_error) {
    return rejectWithValue('Khong the cap nhat trang thai nguoi dung. Vui long thu lai.');
  }
});

const userSlice = createSlice({
  name: 'userDashboard',
  initialState,
  reducers: {
    resetUserState: (state) => {
      state.users = [];
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.users = action.payload;
        state.error = null;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Da co loi xay ra.';
      })
      .addCase(updateUserStatus.pending, (state) => {
        state.error = null;
      })
      .addCase(updateUserStatus.fulfilled, (state, action) => {
        const updatedUser = action.payload;
        const index = state.users.findIndex((user) => user.id === updatedUser.id);
        if (index !== -1) {
          state.users[index] = updatedUser;
        }
      })
      .addCase(updateUserStatus.rejected, (state, action) => {
        state.error = action.payload ?? 'Khong the cap nhat trang thai nguoi dung. Vui long thu lai.';
      });
  },
});

export const { resetUserState } = userSlice.actions;

export const selectUsers = (state: RootState): User[] => state.user.users;
export const selectUserStatus = (state: RootState): RequestStatus => state.user.status;
export const selectUserError = (state: RootState): string | null =>state.user.error;

export default userSlice.reducer;
