import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import apiRequest from '../../api/apiRequest';

interface UserType {
    id: number;
    username: string;
    password: string;
    email?: string;
}

interface LoginPayload {
    username: string;
    password: string;
}

interface UserAuthState {
    isAuthenticated: boolean;
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    token: string | null;
    user: UserType | null;
    error: string | null;
}

const initialState: UserAuthState = {
    isAuthenticated: false,
    status: 'idle',
    token: null,
    user: null,
    error: null,
};

const loginUser = createAsyncThunk<UserType, LoginPayload, { rejectValue: string }>(
    'userAuth/loginUser',
    async ({ username, password }, { rejectWithValue }) => {
        try {
            const normalizedUsername = username.trim();
            const users = await apiRequest<UserType[]>(
                `users?username=${encodeURIComponent(normalizedUsername)}`,
                'GET'
            );

            if (users.length === 0) {
                return rejectWithValue('Username not found.');
            }

            const user = users[0];
            if (user.password !== password.trim()) {
                return rejectWithValue('Incorrect password.');
            }

            return user;
        } catch (error) {
            return rejectWithValue('Unable to reach the server. Please try again.');
        }
    }
);

const userAuthSlice = createSlice({
    name: 'userAuth',
    initialState,
    reducers: {
        logoutUser: (state) => {
            state.isAuthenticated = false;
            state.status = 'idle';
            state.token = null;
            state.user = null;
            state.error = null;
        },
        clearUserAuthError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginUser.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.isAuthenticated = true;
                state.user = action.payload;
                state.token = `user-${action.payload.id}`;
                state.error = null;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.status = 'failed';
                state.isAuthenticated = false;
                state.user = null;
                state.token = null;
                state.error = action.payload ?? 'Login failed.';
            });
    },
});

export const { logoutUser, clearUserAuthError } = userAuthSlice.actions;
export { loginUser };
export default userAuthSlice.reducer;
