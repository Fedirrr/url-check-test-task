import express from 'express';
import cors from 'cors';
import { jobsRouter } from './jobs/jobs.router';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/jobs', jobsRouter);

const port = process.env.PORT ?? 3000;
app.listen(port, () => console.log(`Server running on port ${port}`));
