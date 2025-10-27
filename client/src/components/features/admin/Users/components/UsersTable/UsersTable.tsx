import React from 'react';
import { LockKeyhole, LockKeyholeOpen } from 'lucide-react';
import StatusBadge from '../../../../../ui/StatusBadge/StatusBadge';
import './UsersTable.css';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female';
  status: 'Active' | 'Deactivate';
}

type Props = {
  users: User[];
  onAction?: (userId: string, action: 'lock' | 'unlock') => void;
  startIndex?: number;
  mutatingUserId?: string | null;
};

const UsersTable: React.FC<Props> = ({ users, onAction, startIndex = 0, mutatingUserId = null }) => {
  return (
    <div className="users-table-container">
      <table className="users-table">
        <thead>
          <tr>
            <th className="col-stt">STT</th>
            <th className="col-name">Name</th>
            <th className="col-email">Email</th>
            <th className="col-phone">Phone</th>
            <th className="col-gender">Gender</th>
            <th className="col-status">Status</th>
            <th className="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user, index) => (
            <tr key={user.id}>
              <td className="col-stt">
                <span className="cell-text">{startIndex + index + 1}</span>
              </td>
              <td className="col-name">
                <span className="cell-text">{user.name}</span>
              </td>
              <td className="col-email">
                <span className="cell-text">{user.email}</span>
              </td>
              <td className="col-phone">
                <span className="cell-text">{user.phone}</span>
              </td>
              <td className="col-gender">
                <span className="cell-text">{user.gender}</span>
              </td>
              <td className="col-status">
                <StatusBadge status={user.status} />
              </td>
              <td className="col-actions">
                <button
                  className={`action-btn ${user.status.toLowerCase()} ${
                    mutatingUserId === user.id ? 'disabled' : ''
                  }`}
                  onClick={() => onAction?.(user.id, user.status === 'Active' ? 'lock' : 'unlock')}
                  title={user.status === 'Active' ? 'Lock user' : 'Unlock user'}
                  disabled={mutatingUserId === user.id}
                >
                  {user.status === 'Active' ? (
                    <LockKeyholeOpen className="lock-icon" size={20} />
                  ) : (
                    <LockKeyhole className="lock-icon" size={20} />
                  )}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UsersTable;
