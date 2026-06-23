import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsApi } from '../api/jobs.api';
import { useJobsStore } from '../store/jobs.store';
import type { JobStatus, UrlStatus } from '../../../shared/types';

const TERMINAL: JobStatus[] = ['completed', 'cancelled', 'failed'];

const urlStatusColor: Record<UrlStatus, string> = {
  pending: 'text-gray-400',
  in_progress: 'text-blue-500',
  success: 'text-green-600',
  error: 'text-red-500',
  cancelled: 'text-gray-400',
};

const urlStatusLabel: Record<UrlStatus, string> = {
  pending: 'Pending',
  in_progress: 'In progress',
  success: 'OK',
  error: 'Error',
  cancelled: 'Cancelled',
};

export function JobDetails() {
  const { activeJobId } = useJobsStore();
  const queryClient = useQueryClient();

  const { data: job, isLoading } = useQuery({
    queryKey: ['job', activeJobId],
    queryFn: () => jobsApi.getById(activeJobId!),
    enabled: !!activeJobId,
    refetchInterval: (query) =>
      TERMINAL.includes(query.state.data?.status as JobStatus) ? false : 2000,
  });

  const { mutate: cancel, isPending: isCancelling } = useMutation({
    mutationFn: () => jobsApi.cancel(activeJobId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job', activeJobId] });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });

  if (!activeJobId) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400 text-sm">
        Select a job from the list or create a new one
      </div>
    );
  }

  if (isLoading) {
    return <div className="text-gray-400 text-sm p-4">Loading...</div>;
  }

  if (!job) return null;

  const processed = job.urls.filter((u) =>
    ['success', 'error', 'cancelled'].includes(u.status),
  ).length;
  const isTerminal = TERMINAL.includes(job.status);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-400 mb-1 font-mono">{job.id}</p>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-700">
              {processed} / {job.totalUrls} processed
            </span>
            <span className="text-sm text-gray-400">
              ✓ {job.successCount} · ✗ {job.errorCount}
            </span>
          </div>
        </div>
        {!isTerminal && (
          <button
            onClick={() => cancel()}
            disabled={isCancelling}
            className="rounded-lg border border-red-300 text-red-500 hover:bg-red-50 disabled:opacity-40 text-xs px-3 py-1.5 transition-colors"
          >
            {isCancelling ? 'Cancelling...' : 'Cancel job'}
          </button>
        )}
      </div>

      <div className="w-full bg-gray-200 rounded-full h-1.5">
        <div
          className="bg-indigo-500 h-1.5 rounded-full transition-all"
          style={{ width: `${job.totalUrls ? (processed / job.totalUrls) * 100 : 0}%` }}
        />
      </div>

      <ul className="flex flex-col gap-1">
        {job.urls.map((u, i) => (
          <li
            key={i}
            className="flex items-start gap-3 rounded-lg bg-white border border-gray-200 p-3 text-sm"
          >
            <span className={`shrink-0 text-xs font-medium mt-0.5 w-20 ${urlStatusColor[u.status]}`}>
              {urlStatusLabel[u.status]}
            </span>
            <div className="flex-1 min-w-0">
              <p className="truncate text-gray-600 font-mono text-xs">{u.url}</p>
              {u.error && <p className="text-red-500 text-xs mt-0.5">{u.error}</p>}
            </div>
            <div className="shrink-0 text-right text-xs text-gray-400">
              {u.httpStatus && <span className="text-gray-600">{u.httpStatus}</span>}
              {u.duration && <span className="ml-2">{(u.duration / 1000).toFixed(1)}s</span>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
