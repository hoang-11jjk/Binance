import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../slices/admin/authSlice';
import userAuthReducer from '../slices/user/userAuthSlice';
import userDashboardReducer from '../slices/user/dashboardSlice';

const store = configureStore({
    reducer: {
        auth: authReducer,
        userAuth: userAuthReducer,
        userDashboard: userDashboardReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
