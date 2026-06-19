import { Bell, Search, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';

const titles = {
  '/': 'Dashboard Overview',
  '/doctor-approvals': 'Doctor Approvals',
  '/money-requests': 'Money Requests',
  '/blood-approvals': 'Blood Donations',
  '/organ-approvals': 'Organ Donations',
  '/all-requests': 'All Ongoing Requests',
  '/hospitals': 'Hospitals Management',
  '/users': 'Users Management',
  '/doctors': 'Doctors Management',
  '/blogs': 'Blogs & Articles',
};

export default function Topbar() {
  const { admin } = useAuth();
  const location = useLocation();
  const pageTitle = titles[location.pathname] || 'Dashboard';

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10 backdrop-blur-md bg-white/80">
      <div>
        <h2 className="text-lg font-bold text-slate-800">{pageTitle}</h2>
        <p className="text-xs text-slate-500">Welcome back to LhrSehat Admin</p>
      </div>

      <div className="flex items-center gap-3">

        <div className="flex items-center gap-2.5 pl-3 ml-2 border-l border-slate-200">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-emerald-500 flex items-center justify-center text-white font-bold text-sm shadow">
            {admin?.name?.[0]?.toUpperCase() || 'LA'}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">{admin?.name}</p>
            <p className="text-xs text-slate-500">LhrSehat Admin</p>
          </div>
        </div>
      </div>
    </header>
  );
}