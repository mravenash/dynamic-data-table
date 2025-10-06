import React from 'react';
import { UsersTable } from './UsersTable';

export const App: React.FC = () => (
  <main className="app-shell">
    <h1 className="app-title">Dynamic Data Table</h1>
    <p className="app-subtitle">User data with conditional rendering rules.</p>
    <UsersTable />
  </main>
);
