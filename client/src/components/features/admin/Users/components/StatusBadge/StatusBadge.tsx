import React from 'react';
import './StatusBadge.css';

type Props = {
  status: 'Active' | 'Deactivate';
};

const StatusBadge: React.FC<Props> = ({ status }) => {
  return (
    <div className={`status-badge ${status.toLowerCase()}`}>
      <span className="status-dot"></span>
      <span className="status-text">{status}</span>
    </div>
  );
};

export default StatusBadge;
