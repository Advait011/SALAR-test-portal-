import express from 'express';
import { createSalarRouter } from './_salarRouter.js';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

const salarRouter = createSalarRouter();
app.use('/api/salar', salarRouter);
app.use('/api/index/salar', salarRouter);
app.use('/', salarRouter);

export default app;
