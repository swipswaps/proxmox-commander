import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { Job } from '../types';
import { Terminal, CheckCircle, XCircle, Loader, Clock } from 'lucide-react';

export const Jobs = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [searchParams] = useSearchParams();
  const highlightedId = searchParams.get('highlight');
  
  // Poll for updates
  useEffect(() => {
    const fetchJobs = async () => {
      const all = await api.getAllJobs();
      setJobs(all);
      // Auto-select highlighted job if present and nothing selected
      if (highlightedId && !selectedJob) {
        const target = all.find(j => j.job_id === highlightedId);
        if (target) setSelectedJob(target);
      }
      // Update selected job details if it's running
      if (selectedJob && selectedJob.status === 'running') {
         const updated = all.find(j => j.job_id === selectedJob.job_id);
         if (updated) setSelectedJob(updated);
      }
    };

    fetchJobs();
    const interval = setInterval(fetchJobs, 2000);
    return () => clearInterval(interval);
  }, [highlightedId, selectedJob]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle size={16} className="text-green-500" />;
      case 'failed': return <XCircle size={16} className="text-red-500" />;
      case 'running': return <Loader size={16} className="text-prox-500 animate-spin" />;
      default: return <Clock size={16} className="text-gray-500" />;
    }
  };

  return (
    <div className="flex h-[calc(100vh-140px)] gap-6">
      {/* Job List */}
      <div className="w-1/3 bg-prox-800 border border-prox-700 rounded-xl overflow-hidden flex flex-col">
        <div className="p-4 border-b border-prox-700 bg-prox-900/50">
            <h3 className="font-semibold text-gray-200">Execution History</h3>
        </div>
        <div className="overflow-y-auto flex-1 p-2 space-y-2">
            {jobs.map(job => (
                <div 
                    key={job.job_id}
                    onClick={() => setSelectedJob(job)}
                    className={`p-3 rounded-lg cursor-pointer border transition-all ${
                        selectedJob?.job_id === job.job_id 
                        ? 'bg-prox-700/50 border-prox-500' 
                        : 'bg-prox-900/30 border-transparent hover:bg-prox-700/30'
                    }`}
                >
                    <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-mono text-gray-400">{job.job_id.slice(0, 8)}...</span>
                        {getStatusIcon(job.status)}
                    </div>
                    <div className="font-medium text-sm text-white uppercase">{job.type} VM {job.vmid}</div>
                    <div className="text-xs text-gray-500 mt-1">{new Date(job.started_at).toLocaleString()}</div>
                </div>
            ))}
            {jobs.length === 0 && <div className="p-4 text-center text-gray-500 text-sm">No jobs found.</div>}
        </div>
      </div>

      {/* Log Console */}
      <div className="w-2/3 bg-black border border-prox-700 rounded-xl overflow-hidden flex flex-col font-mono text-sm relative">
        {!selectedJob ? (
            <div className="flex-1 flex items-center justify-center text-gray-600">
                <div className="text-center">
                    <Terminal size={48} className="mx-auto mb-4 opacity-50" />
                    <p>Select a job to view Ansible output</p>
                </div>
            </div>
        ) : (
            <>
                <div className="bg-prox-900 border-b border-prox-700 p-3 flex justify-between items-center text-xs">
                    <span className="text-gray-400">Correlation ID: <span className="text-blue-400">{selectedJob.correlation_id}</span></span>
                    <span className={`px-2 py-0.5 rounded ${selectedJob.status === 'running' ? 'bg-prox-500/20 text-prox-500' : 'bg-gray-800 text-gray-400'}`}>
                        {selectedJob.status.toUpperCase()}
                    </span>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-1 text-gray-300">
                    {selectedJob.logs.split('\n').map((line, i) => (
                        <div key={i} className={`${line.includes('[SUCCESS]') ? 'text-green-400' : line.includes('[INFO]') ? 'text-blue-300' : 'text-gray-300'}`}>
                            {line || <br/>}
                        </div>
                    ))}
                    {selectedJob.status === 'running' && (
                        <div className="animate-pulse">_</div>
                    )}
                </div>
            </>
        )}
      </div>
    </div>
  );
};
