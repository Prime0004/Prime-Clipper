import { Link } from '@tanstack/react-router';
import { Home, LayoutDashboard, Settings, LogOut, Video, X } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface SidebarProps {
  onLogout: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ onLogout, isOpen, onClose }: SidebarProps) {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar Container */}
      <aside className={twMerge(
        clsx(
          "w-64 border-r border-white/5 bg-[#0a0a0a]/95 lg:bg-black/20 backdrop-blur-3xl flex flex-col h-screen fixed left-0 top-0 z-50 transition-transform duration-300 ease-in-out",
          !isOpen && "-translate-x-full lg:translate-x-0"
        )
      )}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Video className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">Creator<span className="text-purple-400">Studio</span></span>
          </div>
          <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-6">
          <Link 
            to="/dashboard" 
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-white bg-white/10 font-medium transition-all"
          >
            <LayoutDashboard className="w-5 h-5 text-purple-400" />
            Dashboard
          </Link>
          <a 
            href="#recent-clips" 
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('recent-clips')?.scrollIntoView({ behavior: 'smooth' });
              onClose();
            }}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all"
          >
            <Video className="w-5 h-5" />
            Recent Clips
          </a>
          <Link 
            to="/" 
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all"
          >
            <Home className="w-5 h-5" />
            Home
          </Link>
          <a 
            href="#" 
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all"
          >
            <Settings className="w-5 h-5" />
            Settings
          </a>
        </nav>

        <div className="p-4 border-t border-white/5">
          <button 
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all"
          >
            <LogOut className="w-5 h-5" />
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}
