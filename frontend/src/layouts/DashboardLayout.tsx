
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  ListTodo,
  Clock,
  ChartNoAxesCombined,
  LogOut,
  CheckSquare,
} from 'lucide-react';

import './DashboardLayout.css';

const navigation = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Calendar',
    path: '/calendar',
    icon: CalendarDays,
  },
  {
    label: 'My Tasks',
    path: '/tasks',
    icon: ListTodo,
  },
  {
    label: 'Upcoming',
    path: '/upcoming',
    icon: Clock,
  },
  {
    label: 'Statistics',
    path: '/statistics',
    icon: ChartNoAxesCombined,
  },
];

function DashboardLayout() {
  function handleLogout() {
    localStorage.removeItem('accessToken');
    window.location.href = '/login';
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <NavLink to="/dashboard" className="layout-brand">
          <span className="brand-icon">
            <CheckSquare size={20} />
          </span>
          <span>TaskFlow</span>
        </NavLink>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="navigation">
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-avatar">U</div>

          <div className="user-info">
            <strong>User</strong>
            <span>Personal workspace</span>
          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>Workspace / TaskFlow</span>

          <div className="topbar-right">
            <span className="status-dot" />
            <span>Workspace active</span>
          </div>
        </header>

        <div className="layout-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default DashboardLayout;
