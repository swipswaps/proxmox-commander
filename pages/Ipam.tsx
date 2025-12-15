import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Inventory, VlanPool } from '../types';
import { RefreshCw, Search } from 'lucide-react';

export const Ipam = () => {
  const [inventory, setInventory] = useState<Inventory | null>(null);
  const [filter, setFilter] = useState('');

  const refresh = () => {
    setInventory(null);
    api.getInventory().then(setInventory);
  };

  useEffect(() => {
    refresh();
  }, []);

  if (!inventory) return <div className="p-10 text-center animate-pulse">Loading IPAM Database...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">IP Address Management</h2>
        <div className="flex gap-4">
             <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
                <input 
                    type="text" 
                    placeholder="Search IPs..." 
                    className="bg-prox-800 border border-prox-700 rounded-full pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-prox-500 outline-none"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                />
            </div>
            <button onClick={refresh} className="p-2 bg-prox-800 border border-prox-700 rounded-full hover:bg-prox-700 text-gray-300">
                <RefreshCw size={18} />
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {Object.entries(inventory).map(([vlanId, poolData]) => {
          const pool = poolData as VlanPool;
          return (
            <div key={vlanId} className="bg-prox-800 border border-prox-700 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-prox-700 bg-prox-900/50 flex justify-between items-center">
                  <div>
                      <h3 className="font-bold text-lg text-white">VLAN {vlanId}</h3>
                      <p className="text-sm text-gray-400">{pool.description}</p>
                  </div>
                  <div className="text-right">
                      <p className="text-xs text-gray-500 font-mono">{pool.subnet}</p>
                      <p className="text-xs text-gray-500">GW: {pool.gateway}</p>
                  </div>
              </div>
              
              <div className="p-6">
                  <div className="mb-4 flex items-center gap-4 text-xs">
                      <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded bg-prox-500"></div> Allocated
                      </div>
                      <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded bg-prox-700/30 border border-prox-700"></div> Free
                      </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
                      {/* Render Allocated */}
                      {Object.entries(pool.allocated).filter(([id, ip]) => ip.includes(filter)).map(([vmid, ip]) => (
                          <div key={vmid} className="bg-prox-500/10 border border-prox-500 rounded p-2 text-center group relative cursor-pointer hover:bg-prox-500 hover:text-white transition-all">
                              <span className="block text-xs font-bold text-prox-500 group-hover:text-white">VM {vmid}</span>
                              <span className="block text-[10px] font-mono opacity-80 truncate">{ip.split('/')[0]}</span>
                          </div>
                      ))}
                      {/* Render Free (limit showing too many for performance demo) */}
                      {pool.free.slice(0, 32).filter(ip => ip.includes(filter)).map((ip, idx) => (
                          <div key={idx} className="bg-prox-900/30 border border-prox-700/50 rounded p-2 text-center opacity-60">
                              <span className="block text-xs font-bold text-gray-600">Free</span>
                              <span className="block text-[10px] font-mono text-gray-500 truncate">{ip.split('/')[0]}</span>
                          </div>
                      ))}
                      {pool.free.length > 32 && (
                          <div className="flex items-center justify-center text-xs text-gray-500 italic">
                              + {pool.free.length - 32} more...
                          </div>
                      )}
                  </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};