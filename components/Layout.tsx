import React from 'react';
import { NavLink } from 'react-router-dom';
import { Activity, LayoutDashboard, Network, Server, Terminal, ShieldCheck } from 'lucide-react';

const SidebarItem = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
        isActive
          ? 'bg-prox-500 text-white shadow-lg shadow-orange-900/20'
          : 'text-gray-400 hover:bg-prox-800 hover:text-white'
      }`
    }
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </NavLink>
);

export const Layout = ({ children }: { children?: React.ReactNode }) => {
  return (
    <div className="flex h-screen bg-prox-900 text-gray-100 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-prox-800 border-r border-prox-700 flex flex-col">
        <div className="p-6 border-b border-prox-700">
          <div className="flex items-center gap-2 text-prox-500">
            <ShieldCheck size={28} />
            <h1 className="text-xl font-bold tracking-tight text-white">Proxmox<br/>Commander</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider">Automation Suite</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <SidebarItem to="/" icon={LayoutDashboard} label="Dashboard" />
          <SidebarItem to="/provision" icon={Server} label="Provision VM" />
          <SidebarItem to="/ipam" icon={Network} label="IPAM & Network" />
          <SidebarItem to="/jobs" icon={Terminal} label="Job Console" />
        </nav>

        <div className="p-4 border-t border-prox-700">
          <div className="flex items-center gap-2 p-3 bg-black/30 rounded border border-prox-700/50">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <div className="text-xs">
              <p className="text-gray-300 font-medium">System Online</p>
              <p className="text-gray-500">Node.js API Active</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-16 border-b border-prox-700 flex items-center justify-between px-8 bg-prox-900/50 backdrop-blur sticky top-0 z-10">
          <h2 className="text-lg font-semibold text-gray-200">
            {/* Breadcrumb style header could go here */}
            Console
          </h2>
          <div className="flex items-center gap-4">
             <span className="px-2 py-1 bg-prox-500/10 text-prox-500 text-xs rounded border border-prox-500/20">
               Environment: {window.location.hostname === 'localhost' ? 'DEV' : 'PROD'}
             </span>
          </div>
        </header>
        <div className="p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};