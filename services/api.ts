import { Inventory, Job, ProvisionRequest, TailscaleStatus } from '../types';

// SET TO FALSE TO USE REAL BACKEND
const USE_MOCK = true;
const API_BASE = 'http://localhost:3000'; // Or your Tailscale IP

// --- Mock Data Generators ---
const mockJobs: Job[] = [
  {
    job_id: 'job_init_001',
    type: 'provision',
    status: 'success',
    logs: '[INFO] Starting provisioning...\n[INFO] IP Allocated: 192.168.10.50\n[SUCCESS] VM Created.',
    correlation_id: 'corr_abc_123',
    started_at: new Date(Date.now() - 3600000).toISOString(),
    finished_at: new Date(Date.now() - 3500000).toISOString(),
    vmid: 100
  }
];

const mockInventory: Inventory = {
  "10": {
    description: "VLAN 10 - Web Servers",
    gateway: "192.168.10.1",
    subnet: "192.168.10.0/24",
    allocated: { "100": "192.168.10.50/24", "101": "192.168.10.51/24" },
    free: Array.from({ length: 25 }, (_, i) => `192.168.10.${i + 52}/24`)
  },
  "20": {
    description: "VLAN 20 - Database",
    gateway: "192.168.20.1",
    subnet: "192.168.20.0/24",
    allocated: { "102": "192.168.20.50/24" },
    free: Array.from({ length: 50 }, (_, i) => `192.168.20.${i + 51}/24`)
  },
  "30": {
    description: "VLAN 30 - DMZ",
    gateway: "192.168.30.1",
    subnet: "192.168.30.0/24",
    allocated: {},
    free: Array.from({ length: 100 }, (_, i) => `192.168.30.${i + 50}/24`)
  }
};

// --- API Implementation ---

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const api = {
  provisionVM: async (data: ProvisionRequest): Promise<{ job_id: string }> => {
    if (USE_MOCK) {
      await delay(1000);
      const newJob: Job = {
        job_id: `job_${Math.random().toString(36).substr(2, 9)}`,
        type: 'provision',
        status: 'running',
        logs: `[INFO] Request received for ${data.vm_name}...\n[INFO] Allocating IPs...`,
        correlation_id: `corr_${Math.random().toString(36).substr(2, 9)}`,
        started_at: new Date().toISOString(),
        vmid: data.vmid
      };
      mockJobs.unshift(newJob);
      
      // Simulate async completion
      setTimeout(() => {
        newJob.status = 'success';
        newJob.logs += `\n[INFO] Ansible Playbook finished.\n[SUCCESS] VM ${data.vmid} created.`;
        newJob.finished_at = new Date().toISOString();
      }, 5000);
      
      return { job_id: newJob.job_id };
    }
    const res = await fetch(`${API_BASE}/provision/vm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  deleteVM: async (vmid: number): Promise<{ job_id: string }> => {
    if (USE_MOCK) {
      await delay(800);
      const newJob: Job = {
        job_id: `job_${Math.random().toString(36).substr(2, 9)}`,
        type: 'delete',
        status: 'running',
        logs: `[INFO] Deleting VM ${vmid}...\n[INFO] Releasing IP addresses...`,
        correlation_id: `corr_${Math.random().toString(36).substr(2, 9)}`,
        started_at: new Date().toISOString(),
        vmid: vmid
      };
      mockJobs.unshift(newJob);

       // Simulate async completion
       setTimeout(() => {
        newJob.status = 'success';
        newJob.logs += `\n[INFO] Ansible Playbook finished.\n[SUCCESS] VM ${vmid} deleted and IPs released.`;
        newJob.finished_at = new Date().toISOString();
      }, 4000);

      return { job_id: newJob.job_id };
    }
    const res = await fetch(`${API_BASE}/delete/vm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vmid })
    });
    return res.json();
  },

  getJobStatus: async (jobId: string): Promise<Job> => {
    if (USE_MOCK) {
      await delay(200);
      const job = mockJobs.find(j => j.job_id === jobId);
      if (!job) throw new Error("Job not found");
      return { ...job }; // Return copy
    }
    const res = await fetch(`${API_BASE}/jobs/${jobId}`);
    return res.json();
  },

  getAllJobs: async (): Promise<Job[]> => {
    // Helper for UI demo, real API might need this endpoint added
    if (USE_MOCK) return [...mockJobs];
    return []; 
  },

  getInventory: async (): Promise<Inventory> => {
    if (USE_MOCK) {
      await delay(500);
      return mockInventory;
    }
    const res = await fetch(`${API_BASE}/inventory`);
    return res.json();
  },

  getTailscaleStatus: async (): Promise<TailscaleStatus> => {
    if (USE_MOCK) {
      await delay(300);
      return {
        status: 'active',
        ip: '100.85.0.1',
        hostname: 'proxmox-controller',
        peers: 4
      };
    }
    // Assuming backend exposes this
    const res = await fetch(`${API_BASE}/tailscale/status`);
    return res.json();
  }
};
