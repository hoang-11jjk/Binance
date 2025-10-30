/* eslint-disable @typescript-eslint/no-unused-vars */
import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import apiRequest from '../../api/apiRequest';

export interface UserType {
  id: string | number;
  fullName: string;
  email: string;
  password: string;
  phone: string;
  gender: boolean;
  status: boolean;
}

interface RegisterPayload {
  username: string;
  password: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface UserAuthState {
  isAuthenticated: boolean;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  user: UserType | null;
  error: string | null;
}

const initialState: UserAuthState = {
  isAuthenticated: false,
  status: 'idle',
  user: null,
  error: null,
};

// Register user
const registerUser = createAsyncThunk<UserType, RegisterPayload, { rejectValue: string }>(
  'userAuth/register',
  async ({ username, password }, { rejectWithValue }) => {
    try {
      // Check if username already exists
      const existingUsers = await apiRequest<UserType[]>(`users?email=${encodeURIComponent(username)}`, 'GET');
      
      if (existingUsers.length > 0) {
        return rejectWithValue('Username already exists.');
      }

      // Create new user
      const newUser: Omit<UserType, 'id'> = {
        fullName: username,
        email: username,
        password,
        phone: '',
        gender: true,
        status: true,
      };

      const createdUser = await apiRequest<UserType>('users', 'POST', newUser);
      return createdUser;
    } catch (_error) {
      return rejectWithValue('Unable to register. Please try again.');
    }
  }
);

// Login user
const loginUser = createAsyncThunk<UserType, LoginPayload, { rejectValue: string }>(
  'userAuth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const users = await apiRequest<UserType[]>(`users?email=${encodeURIComponent(normalizedEmail)}`, 'GET');

      if (users.length === 0) {
        return rejectWithValue('Account not found.');
      }

      const user = users[0];
      // If user is blocked (status = false or string 'false'), prevent login
      const isBlocked = user.status === false || String(user.status).toLowerCase() === 'false';
      if (isBlocked) {
        return rejectWithValue('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ hỗ trợ.');
      }
      // Note: In production, password should be hashed
      // For now, assuming password is stored in db.json (not recommended)
      if (user.password !== password.trim()) {
        return rejectWithValue('Incorrect password.');
      }

      return user;
    } catch (_error) {
      return rejectWithValue('Unable to reach the server. Please try again.');
    }
  }
);

const userAuthSlice = createSlice({
  name: 'userAuth',
  initialState,
  reducers: {
    logout: (state) => {
      state.isAuthenticated = false;
      state.status = 'idle';
      state.user = null;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    setUser: (state, action: PayloadAction<UserType | null>) => {
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Register
    builder
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Registration failed.';
      });

    // Login
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.isAuthenticated = true;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.isAuthenticated = false;
        state.user = null;
        state.error = action.payload ?? 'Login failed.';
      });
  },
});

export const { logout, clearError, setUser } = userAuthSlice.actions;
export { registerUser, loginUser };
export default userAuthSlice.reducer;
