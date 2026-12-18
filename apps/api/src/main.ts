import express from 'express';
import { getHealth } from './health';

/**
 * LEBAZ API scaffold entrypoint.
 * Infrastructure only: no business routes, no database connection.
 * Mongoose/schema work waits for explicit owner approval (docs gate).
 */
const app = express();
const port = Number(process.env.PORT ?? 4000);

app.get('/health', (_req, res) => {
  res.json(getHealth());
});

app.listen(port, () => {
  console.log(`lebaz-api listening on port ${port}`);
});
