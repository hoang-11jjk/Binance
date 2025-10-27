import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../slices/admin/authSlice';
import adminDashboardReducer from '../slices/admin/dashboardSlice';
import userAuthReducer from '../slices/user/userAuthSlice';
import userReducer from '../slices/admin/userSlice';
import categoryReducer from '../slices/admin/categorySlice';

const store = configureStore({
    reducer: {
        auth: authReducer,
        adminDashboard: adminDashboardReducer,
        userAuth: userAuthReducer,
        user: userReducer,
        category: categoryReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
