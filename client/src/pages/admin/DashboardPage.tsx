import TotalUser from '../../components/features/admin/Dashboard/components/TotalUser';
import TotalCategory from '../../components/features/admin/Dashboard/components/TotalCategory';
import TotalSpending from '../../components/features/admin/Dashboard/components/TotalSpending';
import TotalMoney from '../../components/features/admin/Dashboard/components/TotalMoney';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { fetchDashboardStats, selectDashboardStats, selectDashboardStatus } from '../../slices/admin/dashboardSlice';
import ReportMoneyChart from '../../components/features/admin/Dashboard/components/Chard/Chard';

const DashboardPage = () => {
  const dispatch = useAppDispatch();
  const stats = useAppSelector(selectDashboardStats);
  const status = useAppSelector(selectDashboardStatus);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchDashboardStats());
    }
  }, [dispatch, status]);

  const totalUsers = stats?.totalUsers ?? 0;
  const usersGrowth = stats?.userGrowth ?? 0;
  const totalCategories = stats?.totalCategories ?? 0;
  const categoryGrowth = stats?.categoryGrowth ?? 0;
  const totalSpending = stats?.totalSpending ?? 0;
  const spendingGrowth = stats?.spendingGrowth ?? 0;
  const totalBudget = stats?.totalBudget ?? 0;
  const budgetGrowth = stats?.budgetGrowth ?? 0;

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {status === 'loading' && (
        <div style={{ marginBottom: 12, color: '#64748b', paddingTop: 50, paddingLeft: 100 }}>Loading dashboard...</div>
      )}
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', paddingTop: 50, paddingLeft: 100 }}>
        <TotalUser value={totalUsers} change={usersGrowth} />
        <TotalCategory value={totalCategories} change={categoryGrowth} />
        <TotalSpending value={totalSpending} change={spendingGrowth} />
        <TotalMoney value={totalBudget} change={budgetGrowth} />
      </div>
      <ReportMoneyChart />
    </div>
  );
};

export default DashboardPage;
