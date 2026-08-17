import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  FileText, 
  History, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Bell,
  Search,
  User
} from 'lucide-react';
import { motion } from 'framer-motion';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: FileText, label: 'Apply Services', path: '/dashboard' },
    { icon: History, label: 'Application History', path: '/dashboard' },
    { icon: Settings, label: 'Settings', path: '/dashboard' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <motion.aside 
        initial={{ width: 280 }}
        animate={{ width: sidebarOpen ? 280 : 80 }}
        className="bg-brand-900 text-white flex-shrink-0 min-h-screen hidden md:flex flex-col relative z-20 shadow-2xl"
      >
        <div className="p-6 flex items-center justify-center border-b border-brand-800/50">
          <img src="https://upload.wikimedia.org/wikipedia/commons/8/81/TamilNadu_Logo.svg" alt="TN Logo" className="w-12 h-12 object-contain" />
          {sidebarOpen && (
            <div className="ml-3 font-bold text-lg leading-tight">
              TN Smart<br/><span className="text-brand-300">e-Sevai</span>
            </div>
          )}
        </div>

        <div className="flex-1 py-6">
          <nav className="space-y-2 px-4">
            {navItems.map((item) => (
              <Link key={item.label} to={item.path} className="flex items-center px-4 py-3 text-brand-100 hover:bg-brand-800 rounded-xl transition-all group">
                <item.icon className={`w-6 h-6 ${sidebarOpen ? 'mr-4' : 'mx-auto'}`} />
                {sidebarOpen && <span className="font-medium">{item.label}</span>}
              </Link>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-brand-800/50">
          <button onClick={handleLogout} className="flex items-center w-full px-4 py-3 text-red-300 hover:bg-red-500/10 rounded-xl transition-all">
            <LogOut className={`w-6 h-6 ${sidebarOpen ? 'mr-4' : 'mx-auto'}`} />
            {sidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-10 px-6 py-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-lg hover:bg-gray-100 hidden md:block">
              <Menu className="w-6 h-6 text-gray-600" />
            </button>
            <div className="relative hidden md:block">
              <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search services..." 
                className="pl-10 pr-4 py-2 bg-gray-100 border-transparent rounded-full focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all w-64"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="p-2 relative rounded-full hover:bg-gray-100 transition-colors">
              <Bell className="w-6 h-6 text-gray-600" />
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
              <div className="text-right hidden sm:block">
                <div className="text-sm font-semibold text-gray-900">{user?.name || 'Citizen'}</div>
                <div className="text-xs text-gray-500">Applicant</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold">
                <User className="w-5 h-5" />
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50/50">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
