import { Job, JobStatus } from './types';

class JobsService {
  private readonly jobs = new Map<string, Job>();

  create(urls: string[]) {
    const id = crypto.randomUUID();
    const job: Job = {
      id,
      createdAt: new Date(),
      status: 'pending',
      urls: urls.map((url) => ({ url, status: 'pending' })),
    };
    this.jobs.set(id, job);
    this.processJob(job);
    return { jobId: id };
  }

  findAll() {
    return Array.from(this.jobs.values()).map((job) => ({
      id: job.id,
      createdAt: job.createdAt,
      status: job.status,
      totalUrls: job.urls.length,
      successCount: job.urls.filter((u) => u.status === 'success').length,
      errorCount: job.urls.filter((u) => u.status === 'error').length,
    }));
  }

  findOne(id: string) {
    const job = this.jobs.get(id);
    if (!job) return null;
    return {
      id: job.id,
      createdAt: job.createdAt,
      status: job.status,
      totalUrls: job.urls.length,
      successCount: job.urls.filter((u) => u.status === 'success').length,
      errorCount: job.urls.filter((u) => u.status === 'error').length,
      urls: job.urls,
    };
  }

  cancel(id: string) {
    const job = this.jobs.get(id);
    if (!job) return null;
    job.status = 'cancelled';
    job.urls
      .filter((u) => u.status === 'pending')
      .forEach((u) => (u.status = 'cancelled'));
    return this.findOne(id);
  }

  private async processJob(job: Job) {
    job.status = 'in_progress';
    let running = 0;

    const tasks = job.urls.map((urlResult) => async () => {
      while (running >= 5) {
        await new Promise((r) => setTimeout(r, 100));
      }
      running++;
      await this.processUrl(urlResult, job);
      running--;
    });

    await Promise.all(tasks.map((task) => task()));

    if ((job.status as JobStatus) === 'cancelled') return;
    const hasFailed = job.urls.some((u) => u.status === 'error');
    job.status = hasFailed ? 'failed' : 'completed';
  }

  private async processUrl(urlResult: Job['urls'][number], job: Job) {
    if (job.status === 'cancelled') {
      urlResult.status = 'cancelled';
      return;
    }

    urlResult.status = 'in_progress';
    urlResult.startedAt = new Date();

    try {
      const res = await fetch(urlResult.url, { method: 'HEAD' });
      urlResult.httpStatus = res.status;
      urlResult.status = 'success';
    } catch (err) {
      urlResult.status = 'error';
      urlResult.error = err instanceof Error ? err.message : 'Unknown error';
    }

    await new Promise((r) => setTimeout(r, Math.random() * 10_000));

    urlResult.finishedAt = new Date();
    urlResult.duration = urlResult.finishedAt.getTime() - urlResult.startedAt!.getTime();
  }
}

export const jobsService = new JobsService();
