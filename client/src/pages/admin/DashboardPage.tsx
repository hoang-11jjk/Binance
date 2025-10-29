import TotalUser from '../../components/features/admin/Dashboard/components/TotalUser';
import TotalCategory from '../../components/features/admin/Dashboard/components/TotalCategory';
import TotalSpending from '../../components/features/admin/Dashboard/components/TotalSpending';
import TotalMoney from '../../components/features/admin/Dashboard/components/TotalMoney';

const DashboardPage = () => {

  return (
    <div style={{ padding: '50px 0 0 100px' }}>
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        <TotalUser />
        <TotalCategory />
        <TotalSpending />
        <TotalMoney />
      </div>
    </div>
  );
};

export default DashboardPage;
