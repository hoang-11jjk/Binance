import { useEffect, useMemo, useState } from 'react';
import { SearchBar, UsersTable, Pagination } from '../../components/features/admin/Users/components';
import ModalConfirmWarning from '../../components/ui/ModalConfirmWarning/ModalConfirmWarning';
import '../../assets/css/admin/Users.css';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import {
  fetchUsers,
  selectUserError,
  selectUserStatus,
  selectUsers,
  updateUserStatus,
} from '../../slices/admin/userSlice';
import type { User } from '../../components/features/admin/Users/components';

const ITEMS_PER_PAGE = 8;

const UsersPage = () => {
  const dispatch = useAppDispatch();
  const users = useAppSelector(selectUsers);
  const status = useAppSelector(selectUserStatus);
  const error = useAppSelector(selectUserError);

  const [query, setQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingUser, setPendingUser] = useState<User | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [mutatingUserId, setMutatingUserId] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(fetchUsers());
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

  const performStatusUpdate = async (targetUser: User, action: 'lock' | 'unlock') => {
    setMutatingUserId(targetUser.id);
    setMutationError(null);
    try {
      await dispatch(updateUserStatus({ userId: targetUser.id, action })).unwrap();
      if (action === 'lock') {
        setIsConfirmOpen(false);
        setPendingUser(null);
      }
    } catch (err) {
      setMutationError(
        typeof err === 'string' ? err : 'Khong the cap nhat nguoi dung. Vui long thu lai.'
      );
    } finally {
      setMutatingUserId(null);
    }
  };

  const handleAction = (userId: string, action: 'lock' | 'unlock') => {
    const targetUser = users.find((user) => user.id === userId);
    if (!targetUser) {
      return;
    }

    if (action === 'lock') {
      setMutationError(null);
      setPendingUser(targetUser);
      setIsConfirmOpen(true);
      return;
    }

    void performStatusUpdate(targetUser, action);
  };

  const handleCancelLock = () => {
    setIsConfirmOpen(false);
    setPendingUser(null);
    setMutatingUserId(null);
  };

  const handleConfirmLock = () => {
    if (!pendingUser) {
      return;
    }

    void performStatusUpdate(pendingUser, 'lock');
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

        <UsersTable
          users={currentUsers}
          onAction={handleAction}
          startIndex={startIndex}
          mutatingUserId={mutatingUserId}
        />

        {filteredUsers.length === 0 && status === 'succeeded' && (
          <p className="admin-users-message">Khong tim thay nguoi dung phu hop.</p>
        )}

        {totalPages > 1 && filteredUsers.length > 0 && (
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        )}
        {mutationError && <p className="admin-users-message admin-users-message__error">{mutationError}</p>}
      </div>

      {isConfirmOpen && pendingUser && (
        <ModalConfirmWarning
          title="Deactivate user"
          description={`Ban chac chan muon khoa nguoi dung "${pendingUser.name}"?`}
          confirmText="Deactivate"
          cancelText="Cancel"
          onCancel={handleCancelLock}
          onConfirm={handleConfirmLock}
          confirmLoading={mutatingUserId === pendingUser.id}
        />
      )}
    </div>
  );
};

export default UsersPage;
