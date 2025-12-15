import React, { useState } from 'react';
import { api } from '../services/api';
import { NicConfig, ProvisionRequest } from '../types';
import { Plus, Trash2, Cpu, HardDrive, Network, Box } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Provision = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<ProvisionRequest>({
    vm_name: '',
    vmid: 100,
    cores: 2,
    memory: 2048,
    disk_size: 20,
    nics: [{ bridge: 'vmbr0', vlan: '10', ip: 'auto' }]
  });

  const updateField = (field: keyof ProvisionRequest, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateNic = (index: number, field: keyof NicConfig, value: string) => {
    const newNics = [...formData.nics];
    newNics[index] = { ...newNics[index], [field]: value };
    setFormData(prev => ({ ...prev, nics: newNics }));
  };

  const addNic = () => {
    setFormData(prev => ({
      ...prev,
      nics: [...prev.nics, { bridge: 'vmbr0', vlan: '10', ip: 'auto' }]
    }));
  };

  const removeNic = (index: number) => {
    if (formData.nics.length === 1) return;
    setFormData(prev => ({
      ...prev,
      nics: prev.nics.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.provisionVM(formData);
      // Navigate to jobs page to watch it
      navigate(`/jobs?highlight=${res.job_id}`);
    } catch (err) {
      console.error(err);
      alert('Provisioning failed. Check console.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-prox-800 border border-prox-700 rounded-xl p-8 shadow-lg">
        <div className="mb-8 border-b border-prox-700 pb-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Box className="text-prox-500"/> Provision New VM
            </h2>
            <p className="text-gray-400 mt-1">Configure hardware and networking. IPAM will automatically assign IPs.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* General Config */}
          <section className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <Cpu size={16} /> General & Compute
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">VM Name</label>
                <input
                  type="text"
                  required
                  className="w-full bg-prox-900 border border-prox-700 rounded-md px-4 py-2 text-white focus:ring-2 focus:ring-prox-500 focus:border-transparent outline-none transition-all"
                  placeholder="e.g. web-server-01"
                  value={formData.vm_name}
                  onChange={e => updateField('vm_name', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">VM ID</label>
                <input
                  type="number"
                  required
                  className="w-full bg-prox-900 border border-prox-700 rounded-md px-4 py-2 text-white focus:ring-2 focus:ring-prox-500 outline-none"
                  value={formData.vmid}
                  onChange={e => updateField('vmid', parseInt(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Cores</label>
                <input
                  type="number"
                  min="1"
                  className="w-full bg-prox-900 border border-prox-700 rounded-md px-4 py-2 text-white focus:ring-2 focus:ring-prox-500 outline-none"
                  value={formData.cores}
                  onChange={e => updateField('cores', parseInt(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Memory (MB)</label>
                <input
                  type="number"
                  step="512"
                  className="w-full bg-prox-900 border border-prox-700 rounded-md px-4 py-2 text-white focus:ring-2 focus:ring-prox-500 outline-none"
                  value={formData.memory}
                  onChange={e => updateField('memory', parseInt(e.target.value))}
                />
              </div>
            </div>
          </section>

          {/* Storage */}
          <section className="space-y-4">
             <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <HardDrive size={16} /> Storage
            </h3>
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Disk Size (GB)</label>
                <input
                  type="number"
                  className="w-full bg-prox-900 border border-prox-700 rounded-md px-4 py-2 text-white focus:ring-2 focus:ring-prox-500 outline-none"
                  value={formData.disk_size}
                  onChange={e => updateField('disk_size', parseInt(e.target.value))}
                />
            </div>
          </section>

          {/* Networking */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <Network size={16} /> Networking (Multi-NIC)
                </h3>
                <button
                    type="button"
                    onClick={addNic}
                    className="text-xs flex items-center gap-1 bg-prox-700 hover:bg-prox-600 px-3 py-1 rounded text-white transition-colors"
                >
                    <Plus size={14} /> Add NIC
                </button>
            </div>
            
            <div className="space-y-3">
              {formData.nics.map((nic, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-4 items-end bg-prox-900/50 p-4 rounded-lg border border-prox-700">
                  <div className="col-span-3">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Bridge</label>
                    <input
                      type="text"
                      className="w-full bg-prox-900 border border-prox-700 rounded px-2 py-1 text-sm focus:border-prox-500 outline-none"
                      value={nic.bridge}
                      onChange={e => updateNic(idx, 'bridge', e.target.value)}
                    />
                  </div>
                  <div className="col-span-3">
                    <label className="block text-xs font-medium text-gray-500 mb-1">VLAN Tag</label>
                    <input
                      type="text"
                      className="w-full bg-prox-900 border border-prox-700 rounded px-2 py-1 text-sm focus:border-prox-500 outline-none"
                      value={nic.vlan}
                      onChange={e => updateNic(idx, 'vlan', e.target.value)}
                    />
                  </div>
                  <div className="col-span-5">
                    <label className="block text-xs font-medium text-gray-500 mb-1">IP Address</label>
                    <input
                      type="text"
                      className="w-full bg-prox-900 border border-prox-700 rounded px-2 py-1 text-sm focus:border-prox-500 outline-none font-mono"
                      value={nic.ip}
                      onChange={e => updateNic(idx, 'ip', e.target.value)}
                    />
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <button
                        type="button"
                        onClick={() => removeNic(idx)}
                        className="text-gray-500 hover:text-red-500 transition-colors p-1"
                        disabled={formData.nics.length === 1}
                    >
                        <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="pt-6 border-t border-prox-700 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className={`px-6 py-3 bg-prox-500 hover:bg-prox-400 text-white font-bold rounded-md shadow-lg shadow-orange-900/20 transition-all transform active:scale-95 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {loading ? 'Submitting to Ansible...' : 'Provision VM'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
