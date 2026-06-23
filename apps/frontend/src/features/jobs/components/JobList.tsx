import { useQuery } from '@tanstack/react-query';
import { jobsApi } from '../api/jobs.api';
import { useJobsStore } from '../store/jobs.store';
import type { JobStatus } from '../../../shared/types';

const statusLabel: Record<JobStatus, string> = {
  pending: 'Pending',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
  failed: 'Failed',
};

const statusColor: Record<JobStatus, string> = {
  pending: 'text-gray-400',
  in_progress: 'text-blue-500',
  completed: 'text-green-600',
  cancelled: 'text-gray-400',
  failed: 'text-red-500',
};

export function JobList() {
  const { activeJobId, setActiveJobId } = useJobsStore();

  const TERMINAL: JobStatus[] = ['completed', 'cancelled', 'failed'];

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['jobs'],
    queryFn: jobsApi.getAll,
    refetchInterval: (query) => {
      const jobs = query.state.data ?? [];
      const hasActive = jobs.some((j) => !TERMINAL.includes(j.status));
      return hasActive ? 3000 : false;
    },
  });

  if (isLoading) return <p className="text-gray-400 text-sm">Loading...</p>;
  if (!jobs?.length) return <p className="text-gray-400 text-sm">No jobs yet</p>;

  return (
    <ul className="flex flex-col gap-2">
      {[...jobs].reverse().map((job) => (
        <li
          key={job.id}
          onClick={() => setActiveJobId(job.id)}
          className={`rounded-lg border p-3 cursor-pointer transition-colors ${
            activeJobId === job.id
              ? 'border-indigo-400 bg-indigo-50'
              : 'border-gray-200 bg-white hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className={`text-xs font-medium ${statusColor[job.status]}`}>
              {statusLabel[job.status]}
            </span>
            <span className="text-xs text-gray-400">
              {new Date(job.createdAt).toLocaleTimeString()}
            </span>
          </div>
          <div className="text-xs text-gray-500">
            {job.totalUrls} URLs · ✓ {job.successCount} · ✗ {job.errorCount}
          </div>
          <div className="text-xs text-gray-300 mt-1 truncate font-mono">{job.id}</div>
        </li>
      ))}
    </ul>
  );
}
