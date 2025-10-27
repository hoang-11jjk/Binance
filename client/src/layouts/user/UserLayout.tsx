import { Outlet } from 'react-router-dom';
import Header from '../../components/common/user/Header/Header';
import Sidebar from '../../components/common/user/Sidebar/Sidebar';
import Banner from '../../components/common/user/Banner/Banner';
import BudgetCards from '../../components/common/user/BudgetCards/BudgetCards';
import PageTitle from '../../components/common/user/PageTitle/PageTitle';


const UserLayout = () => {
  return (
    <div className="relative min-h-screen bg-slate-50 text-slate-900">
      <Header />
      <Sidebar />
      <main className="ml-[220px]">
        <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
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
