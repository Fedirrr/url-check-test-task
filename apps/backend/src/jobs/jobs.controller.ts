import { RequestHandler } from 'express';
import { jobsService } from './jobs.service';

export const createJob: RequestHandler = (req, res) => {
  const { urls } = req.body;
  const result = jobsService.create(urls);
  res.status(201).json(result);
};

export const getJobs: RequestHandler = (_req, res) => {
  res.json(jobsService.findAll());
};

export const getJob: RequestHandler<{ id: string }> = (req, res) => {
  const job = jobsService.findOne(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json(job);
};

export const cancelJob: RequestHandler<{ id: string }> = (req, res) => {
  const job = jobsService.cancel(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json(job);
};
