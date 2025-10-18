import { Outlet } from 'react-router-dom';
import Header from '../../components/common/admin/Header';
import NavBar from '../../components/common/admin/NavBar';

const AdminLayout = () => {
  return (
    <div className="with-admin-header min-h-screen bg-slate-50 text-slate-900">
      <Header />
      <NavBar />
      <main className="with-admin-navbar">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
