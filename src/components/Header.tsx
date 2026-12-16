import React from 'react';

export const Header: React.FC = () => {
  return (
    <div className="header">
      <h1>Document Asset Fetcher</h1>
      <p className="header-desc">
        Enter your DTV code and image range to dynamically retrieve and view records.
      </p>
    </div>
  );
};
