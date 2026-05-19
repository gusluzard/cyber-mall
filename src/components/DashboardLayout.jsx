import React from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function DashboardLayout({ children }) {
  return (
    <div className="flex h-screen overflow-hidden bg-background text-on-surface">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar />
        <div className="flex-1 overflow-y-auto p-margin custom-scrollbar">
          <div className="max-w-7xl mx-auto space-y-xl">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
