import { Router } from 'express';
import { createJob, getJobs, getJob, cancelJob } from './jobs.controller';

export const jobsRouter = Router();

jobsRouter.post('/', createJob);
jobsRouter.get('/', getJobs);
jobsRouter.get('/:id', getJob);
jobsRouter.delete('/:id', cancelJob);
