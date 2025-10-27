import React from 'react';
import './SearchBar.css';

type Props = {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
};

const SearchBar: React.FC<Props> = ({ value, onChange, placeholder = 'Search here ...', className }) => {
  return (
    <div className={`admin-users-search ${className ?? ''}`.trim()}>
      <input
        className="admin-users-search-input"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      <span className="admin-users-search-icon" aria-hidden>🔍</span>
    </div>
  );
};

export default SearchBar;
