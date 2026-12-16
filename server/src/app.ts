import expressApp from 'express';

const app = expressApp();

app.use('/', (_req, res, _next) => {
  res.json({ message: 'Connected!' });
});

export default app;
