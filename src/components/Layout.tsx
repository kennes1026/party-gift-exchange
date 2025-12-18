// File: src/components/Layout.tsx

import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';

const navItems = [
  { to: '/', label: '活動設定' },
  { to: '/participants', label: '人員管理' },
  { to: '/gifts', label: '禮物管理' },
  { to: '/draw', label: '抽獎' },
  { to: '/results', label: '結果' },
  { to: '/sound', label: '音效' },
];

export const Layout: React.FC = () => {
  const activity = useAppStore((state) => state.activity);

  return (
    <div className="min-h-screen bg-gradient-to-br from-party-primary/10 via-party-secondary/10 to-party-accent/10">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-party-dark text-center">
            {activity.theme || '派對交換禮物抽籤系統'}
          </h1>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-party-dark shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-1 overflow-x-auto py-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-party-primary text-white'
                      : 'text-gray-300 hover:bg-party-primary/20 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-party-dark text-gray-400 text-center py-4 mt-8">
        <p className="text-sm">派對交換禮物抽籤系統 v1.0</p>
      </footer>
    </div>
  );
};

export default Layout;
