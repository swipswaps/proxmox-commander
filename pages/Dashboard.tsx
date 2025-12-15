import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Inventory, TailscaleStatus, Job, VlanPool } from '../types';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { Activity, Server, Shield, Wifi } from 'lucide-react';

const StatCard = ({ title, value, subtext, icon: Icon, color }: any) => (
  <div className="bg-prox-800 border border-prox-700 rounded-xl p-6 shadow-sm">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-400">{title}</p>
        <h3 className="text-2xl font-bold mt-2 text-white">{value}</h3>
        <p className={`text-xs mt-1 ${color}`}>{subtext}</p>
      </div>
      <div className={`p-3 rounded-lg bg-prox-900 border border-prox-700 text-gray-300`}>
        <Icon size={24} />
      </div>
    </div>
  </div>
);

export const Dashboard = () => {
  const [inventory, setInventory] = useState<Inventory | null>(null);
  const [tsStatus, setTsStatus] = useState<TailscaleStatus | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    api.getInventory().then(setInventory);
    api.getTailscaleStatus().then(setTsStatus);
    api.getAllJobs().then(setJobs);
  }, []);

  if (!inventory || !tsStatus) return <div className="p-10 text-center text-gray-500">Loading Dashboard Data...</div>;

  // Chart Data Prep
  const vlanData = Object.entries(inventory).map(([key, pool]) => {
    const vlanPool = pool as VlanPool;
    return {
      name: `VLAN ${key}`,
      allocated: Object.keys(vlanPool.allocated).length,
      free: vlanPool.free.length,
      total: Object.keys(vlanPool.allocated).length + vlanPool.free.length
    };
  });

  const totalAllocated = vlanData.reduce((acc, curr) => acc + curr.allocated, 0);
  const totalFree = vlanData.reduce((acc, curr) => acc + curr.free, 0);

  const pieData = [
    { name: 'Allocated', value: totalAllocated },
    { name: 'Free', value: totalFree }
  ];

  const COLORS = ['#e56f2e', '#3e3e42'];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Active VMs" 
          value={totalAllocated} 
          subtext="Across all VLANs" 
          icon={Server} 
          color="text-prox-500" 
        />
        <StatCard 
          title="Available IPs" 
          value={totalFree} 
          subtext="Ready for provisioning" 
          icon={Activity} 
          color="text-green-500" 
        />
        <StatCard 
          title="Tailscale" 
          value={tsStatus.status === 'active' ? 'Online' : 'Offline'} 
          subtext={`IP: ${tsStatus.ip}`} 
          icon={Shield} 
          color={tsStatus.status === 'active' ? 'text-green-500' : 'text-red-500'} 
        />
        <StatCard 
          title="Recent Jobs" 
          value={jobs.length} 
          subtext="In the last 24h" 
          icon={Activity} 
          color="text-blue-400" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* VLAN Usage Chart */}
        <div className="bg-prox-800 border border-prox-700 rounded-xl p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold mb-6">Network Allocation by VLAN</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vlanData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3e3e42" horizontal={false} />
                <XAxis type="number" stroke="#9ca3af" />
                <YAxis dataKey="name" type="category" stroke="#9ca3af" width={60} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e1e1e', borderColor: '#3e3e42', color: '#fff' }} 
                  itemStyle={{ color: '#fff' }}
                />
                <Legend />
                <Bar dataKey="allocated" name="Allocated IPs" stackId="a" fill="#e56f2e" radius={[0, 4, 4, 0]} />
                <Bar dataKey="free" name="Free IPs" stackId="a" fill="#3e3e42" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Total Utilization */}
        <div className="bg-prox-800 border border-prox-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-2">IP Pool Saturation</h3>
          <div className="h-64 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1e1e1e', borderColor: '#3e3e42' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                <span className="text-3xl font-bold">{Math.round((totalAllocated / (totalAllocated + totalFree)) * 100)}%</span>
                <span className="text-xs text-gray-500">USED</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tailscale Detailed Status */}
      <div className="bg-prox-800 border border-prox-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
                <Wifi size={20} className="text-prox-500" />
                Tailscale Subnet Router
            </h3>
            <span className={`px-2 py-1 rounded text-xs font-bold ${tsStatus.status === 'active' ? 'bg-green-900/30 text-green-500' : 'bg-red-900/30 text-red-500'}`}>
                {tsStatus.status.toUpperCase()}
            </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="bg-prox-900 p-3 rounded border border-prox-700">
                <span className="block text-gray-500 text-xs uppercase mb-1">Hostname</span>
                <span className="font-mono text-gray-200">{tsStatus.hostname}</span>
            </div>
            <div className="bg-prox-900 p-3 rounded border border-prox-700">
                <span className="block text-gray-500 text-xs uppercase mb-1">Tailscale IP</span>
                <span className="font-mono text-gray-200">{tsStatus.ip}</span>
            </div>
            <div className="bg-prox-900 p-3 rounded border border-prox-700">
                <span className="block text-gray-500 text-xs uppercase mb-1">Active Peers</span>
                <span className="font-mono text-gray-200">{tsStatus.peers} Connected</span>
            </div>
        </div>
      </div>
    </div>
  );
};