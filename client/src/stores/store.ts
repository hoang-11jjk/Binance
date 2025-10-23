import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../slices/admin/authSlice';
import adminDashboardReducer from '../slices/admin/dashboardSlice';
import userAuthReducer from '../slices/user/userAuthSlice';
import userDashboardReducer from '../slices/admin/userSlice';

const store = configureStore({
    reducer: {
        auth: authReducer,
        adminDashboard: adminDashboardReducer,
        userAuth: userAuthReducer,
        userDashboard: userDashboardReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
