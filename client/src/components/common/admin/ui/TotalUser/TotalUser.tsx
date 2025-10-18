import '../../../../../assets/css/TotalUser.css';

const TotalUser = () => {
  return (
    <div className="total-user-card">
      <div className="total-user-card__label">USER</div>
      <div className="total-user-card__content">
        <div className="total-user-card__value">1,500</div>
        <div className="total-user-card__change">
          + 36%
          <svg
            className="total-user-card__arrow"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default TotalUser;
