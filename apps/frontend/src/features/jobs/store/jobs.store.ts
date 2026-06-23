import { create } from 'zustand';
import type { JobDetails } from '../../../shared/types';

interface JobsState {
  activeJobId: string | null;
  activeJobDetails: JobDetails | null;
  setActiveJobId: (id: string | null) => void;
  setActiveJobDetails: (details: JobDetails | null) => void;
}

export const useJobsStore = create<JobsState>((set) => ({
  activeJobId: null,
  activeJobDetails: null,
  setActiveJobId: (id) => set({ activeJobId: id, activeJobDetails: null }),
  setActiveJobDetails: (details) => set({ activeJobDetails: details }),
}));
