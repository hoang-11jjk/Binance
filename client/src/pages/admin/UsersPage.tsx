import { useEffect, useMemo, useState } from 'react';
import { SearchBar, UsersTable, Pagination } from '../../components/features/admin/Users/components';
import '../../assets/css/admin/Users.css';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import {
  fetchDashboardUsers,
  selectDashboardError,
  selectDashboardStatus,
  selectDashboardUsers,
  updateUserStatus,
} from '../../slices/user/dashboardSlice';

const ITEMS_PER_PAGE = 8;

const UsersPage = () => {
  const dispatch = useAppDispatch();
  const users = useAppSelector(selectDashboardUsers);
  const status = useAppSelector(selectDashboardStatus);
  const error = useAppSelector(selectDashboardError);

  const [query, setQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(fetchDashboardUsers());
    }
  }, [dispatch, status]);

  const filteredUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return users;
    }

    return users.filter((user) => {
      const nameMatch = user.name?.toLowerCase().includes(normalizedQuery);
      const emailMatch = user.email?.toLowerCase().includes(normalizedQuery);
      const phoneMatch = user.phone?.includes(normalizedQuery);
      return Boolean(nameMatch || emailMatch || phoneMatch);
    });
  }, [users, query]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / ITEMS_PER_PAGE));
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentUsers = filteredUsers.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  useEffect(() => {
    setCurrentPage(1);
  }, [query]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handleAction = (userId: string, action: 'lock' | 'unlock') => {
    dispatch(updateUserStatus({ userId, action }));
  };

  const handleSearchChange = (newQuery: string) => {
    setQuery(newQuery);
  };

  return (
    <div className="admin-users-page">
      <div className="admin-users-toolbar">
        <SearchBar value={query} onChange={handleSearchChange} placeholder="Search here ..." />
      </div>

      <div className="admin-users-table-wrapper">
        {status === 'loading' && <p className="admin-users-message">Dang tai du lieu...</p>}
        {status === 'failed' && error && (
          <p className="admin-users-message admin-users-message__error">{error}</p>
        )}

        <UsersTable users={currentUsers} onAction={handleAction} startIndex={startIndex} />

        {filteredUsers.length === 0 && status === 'succeeded' && (
          <p className="admin-users-message">Khong tim thay nguoi dung phu hop.</p>
        )}

        {totalPages > 1 && filteredUsers.length > 0 && (
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        )}
      </div>
    </div>
  );
};

export default UsersPage;
