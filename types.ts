export interface NicConfig {
  bridge: string;
  vlan: string;
  ip: string; // 'auto' or specific IP
  gw?: string;
}

export interface ProvisionRequest {
  vm_name: string;
  vmid: number;
  cores: number;
  memory: number;
  disk_size: number;
  nics: NicConfig[];
}

export interface Job {
  job_id: string;
  type: 'provision' | 'delete';
  status: 'pending' | 'running' | 'success' | 'failed';
  logs: string;
  correlation_id: string;
  started_at: string;
  finished_at?: string;
  vmid?: number;
}

export interface VlanPool {
  description: string;
  gateway: string;
  subnet: string;
  allocated: Record<string, string>; // vmid -> ip
  free: string[];
}

export interface Inventory {
  [vlanId: string]: VlanPool;
}

export interface TailscaleStatus {
  status: 'active' | 'inactive' | 'error';
  ip: string;
  hostname: string;
  peers: number;
}
