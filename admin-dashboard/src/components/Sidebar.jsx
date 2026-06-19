import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCheck,
  HeartHandshake,
  Droplet,
  HeartPulse,
  Hospital,
  Users,
  Stethoscope,
  Newspaper,
  Layers,
  LogOut,
  Activity,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import clsx from 'clsx';

const menu = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/money-requests', icon: HeartHandshake, label: 'Money Requests' },
  { to: '/blood-approvals', icon: Droplet, label: 'Blood Donations' },
  { to: '/organ-approvals', icon: HeartPulse, label: 'Organ Donations' },
  { to: '/all-requests', icon: Layers, label: 'All Requests' },
  { to: '/hospitals', icon: Hospital, label: 'Hospitals' },
  { to: '/users', icon: Users, label: 'Users' },
  { to: '/doctors', icon: Stethoscope, label: 'Doctors' },
  { to: '/blogs', icon: Newspaper, label: 'Blogs' },
];

export default function Sidebar() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 h-screen sticky top-0 bg-gradient-to-b from-brand-800 via-brand-700 to-emerald-700 text-white flex flex-col shadow-2xl">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">LhrSehat</h1>
            <p className="text-[10px] uppercase tracking-widest text-emerald-200 font-semibold">
              Admin Panel
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {menu.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group',
                  isActive
                    ? 'bg-white text-brand-700 shadow-lg font-semibold'
                    : 'text-emerald-50 hover:bg-white/10 hover:translate-x-1'
                )
              }
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-300 to-brand-300 flex items-center justify-center text-brand-800 font-bold">
            {admin?.name?.[0]?.toUpperCase() || 'LA'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{admin?.name || 'LhrSehat Admin'}</p>
            <p className="text-xs text-emerald-200 truncate">{admin?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg hover:bg-white/20 transition-colors"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}