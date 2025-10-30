import { Outlet } from 'react-router-dom';
import Header from '../../components/common/user/Header/Header';
import Sidebar from '../../components/common/user/Sidebar/Sidebar';
import Banner from '../../components/common/user/Banner/Banner';
import BudgetCards from '../../components/common/user/BudgetCards/BudgetCards';
import PageTitle from '../../components/common/user/PageTitle/PageTitle';


const UserLayout = () => {
  return (
    <div className="relative min-h-screen bg-gray-950 text-gray-100">
      <Header />
      <Sidebar />
      <main className="pt-20">
        <div className="mx-auto max-w-6xl px-6 py-8 space-y-6">
          <Banner />
          <PageTitle />
          <BudgetCards/>
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default UserLayout;
