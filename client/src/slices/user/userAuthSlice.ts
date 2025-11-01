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
  fullName: string;
  email: string;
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
  async ({ fullName, email, password }, { rejectWithValue }) => {
    try {
      const trimmedFullName = fullName.trim();
      const normalizedEmail = email.trim().toLowerCase();
      const sanitizedPassword = password.trim();

      // Check if username/email already exists (case-insensitive)
      // First try a direct filtered request
      let existingUsers = await apiRequest<UserType[]>(`users?email=${encodeURIComponent(normalizedEmail)}`, 'GET');

      if (existingUsers.length === 0) {
        // Fallback: fetch all and compare case-insensitively (for legacy mixed-case records)
        const allUsers = await apiRequest<UserType[]>(`users`, 'GET');
        existingUsers = allUsers.filter(
          (u) => u.email?.trim().toLowerCase() === normalizedEmail
        );
      }

      if (existingUsers.length > 0) {
        return rejectWithValue('An account with this email already exists.');
      }

      // Create new user
      const newUser: Omit<UserType, 'id'> = {
        fullName: trimmedFullName,
        email: normalizedEmail,
        password: sanitizedPassword,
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
      // Try exact match with normalized email first
      let users = await apiRequest<UserType[]>(`users?email=${encodeURIComponent(normalizedEmail)}`, 'GET');

      if (users.length === 0) {
        // Fallback: fetch all and find case-insensitive match
        const allUsers = await apiRequest<UserType[]>(`users`, 'GET');
        const found = allUsers.find(
          (u) => u.email?.trim().toLowerCase() === normalizedEmail
        );
        if (!found) {
          return rejectWithValue('Account not found.');
        }
        users = [found];
      }

      const user = users[0];
      // If user is blocked (status = false or string 'false'), prevent login
      const isBlocked = user.status === false || String(user.status).toLowerCase() === 'false';
      if (isBlocked) {
        return rejectWithValue('Your account has been locked. Please contact support.');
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
      state.isAuthenticated = Boolean(action.payload);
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
