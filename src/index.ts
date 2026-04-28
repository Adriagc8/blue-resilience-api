import './types';
import app from './app';
import { env } from './config/env';

const server = app.listen(env.PORT, () => {
  console.log(`API service listening on port ${env.PORT}`);
});

export default server;
