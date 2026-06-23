import { http } from '../../../shared/api/http';
import type { Job, JobDetails } from '../../../shared/types';

export const jobsApi = {
  create: (urls: string[]) =>
    http.post<{ jobId: string }>('/api/jobs', { urls }).then((r) => r.data),

  getAll: () =>
    http.get<Job[]>('/api/jobs').then((r) => r.data),

  getById: (id: string) =>
    http.get<JobDetails>(`/api/jobs/${id}`).then((r) => r.data),

  cancel: (id: string) =>
    http.delete(`/api/jobs/${id}`).then((r) => r.data),
};
