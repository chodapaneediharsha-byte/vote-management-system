import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Vote, Users, Settings, LogOut } from 'lucide-react';
import { useAuthStore } from '../../store/authStore.jsx';
import { cn } from '../../utils/cn.jsx';

const Sidebar = () => {
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const isAdmin = user?.role === 'Admin';

  const menuItems = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Voting Booth', path: '/vote', icon: Vote, voterOnly: true },
    { name: 'Voters Control', path: '/admin/voters', icon: Users, adminOnly: true },
    { name: 'Election Setup', path: '/admin/elections', icon: Settings, adminOnly: true },
  ].filter(item => {
    if (item.adminOnly) return isAdmin;
    if (item.voterOnly) return !isAdmin;
    return true;
  });

  return (
    <div className="w-64 h-screen classic-sidebar flex flex-col p-6 fixed left-0 top-0 z-50">
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
          <Vote className="text-white" size={24} />
        </div>
        <span className="font-bold text-xl font-outfit tracking-tight text-white uppercase">Core-Vote</span>
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link key={item.path} to={item.path}>
              <motion.div
                whileHover={{ x: 4 }}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                  isActive 
                    ? "bg-blue-600/10 text-blue-400 border border-blue-500/20" 
                    : "text-slate-500 hover:text-white hover:bg-slate-800"
                )}
              >
                <Icon size={18} className={isActive ? "text-blue-400" : "text-slate-600 group-hover:text-slate-400"} />
                <span className="font-semibold text-sm tracking-wide">{item.name}</span>
                {isActive && (
                  <motion.div layoutId="active-pill" className="ml-auto w-1 h-4 bg-blue-500 rounded-full" />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-6 border-t border-slate-800">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-400 uppercase">
            {user?.name?.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold truncate text-white">{user?.name}</p>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{user?.role}</p>
          </div>
        </div>
        <button 
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-red-600/10 text-red-500 hover:bg-red-600 hover:text-white transition-all text-[10px] font-bold uppercase tracking-widest border border-red-500/10"
        >
          <LogOut size={12} />
          Terminate Session
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
