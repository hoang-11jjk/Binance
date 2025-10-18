import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { AdminType } from '../../types/adminType';
import apiRequest from '../../api/apiRequest';

interface LoginPayload {
    email: string;
    password: string;
}

interface AuthState {
    isAuthenticated: boolean;
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    token: string | null;
    admin: AdminType | null;
    error: string | null;
}

const initialState: AuthState = {
    isAuthenticated: false,
    status: 'idle',
    token: null,
    admin: null,
    error: null,
};

const loginAdmin = createAsyncThunk<AdminType, LoginPayload, { rejectValue: string }>(
    'auth/loginAdmin',
    async ({ email, password }, { rejectWithValue }) => {
        try {
            const normalizedEmail = email.trim().toLowerCase();
            const admins = await apiRequest<AdminType[]>(`admins?email=${encodeURIComponent(normalizedEmail)}`, 'GET');

            if (admins.length === 0) {
                return rejectWithValue('Account not found.');
            }

            const admin = admins[0];
            if (admin.password !== password.trim()) {
                return rejectWithValue('Incorrect password.');
            }

            return admin;
        } catch (_error) {
            return rejectWithValue('Unable to reach the server. Please try again.');
        }
    }
);

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        logout: (state) => {
            state.isAuthenticated = false;
            state.status = 'idle';
            state.token = null;
            state.admin = null;
            state.error = null;
        },
        clearAuthError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginAdmin.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(loginAdmin.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.isAuthenticated = true;
                state.admin = action.payload;
                state.token = `admin-${action.payload.id}`;
                state.error = null;
            })
            .addCase(loginAdmin.rejected, (state, action) => {
                state.status = 'failed';
                state.isAuthenticated = false;
                state.admin = null;
                state.token = null;
                state.error = action.payload ?? 'Login failed.';
            });
    },
});

export const { logout, clearAuthError } = authSlice.actions;
export { loginAdmin };
export default authSlice.reducer;
