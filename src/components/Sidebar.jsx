import React from 'react';
import { LayoutDashboard, FolderKanban, Users } from 'lucide-react';

export default function Sidebar({ user, activeTab, setActiveTab }) {
  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'projects', icon: FolderKanban, label: 'All Projects' },
    { id: 'stakeholders', icon: Users, label: 'Stakeholders' },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex-col hidden md:flex">
      <div className="p-6">
        <h1 className="text-xl font-bold text-white flex items-center">
          <LayoutDashboard className="mr-2" /> BPO Hub
        </h1>
      </div>
      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
              activeTab === item.id
                ? 'bg-slate-800 text-white'
                : 'hover:bg-slate-800 hover:text-white'
            }`}
          >
            <item.icon className="w-5 h-5 mr-3" /> {item.label}
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-xs overflow-hidden">
            {user?.uid?.substring(0, 2).toUpperCase() || 'BP'}
          </div>
          <div className="ml-3 truncate">
            <p className="text-sm font-medium text-white">Process Owner</p>
            <p
              className="text-xs text-slate-400 truncate w-32"
              title={user?.uid}
            >
              {user?.uid || 'Guest'}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
