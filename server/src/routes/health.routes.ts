import { type HealthStatus } from '@skillder/shared';
import { Router } from 'express';
import mongoose from 'mongoose';
import { sendOk } from '../utils/respond.js';

export const healthRouter: Router = Router();

/** Liveness + readiness in one: the process is up, and `db` tells you if it can serve real traffic. */
healthRouter.get('/', (_req, res) => {
  const health: HealthStatus = {
    status: 'up',
    uptime: process.uptime(),
    db:
      mongoose.connection.readyState === mongoose.ConnectionStates.connected
        ? 'connected'
        : 'disconnected',
    timestamp: new Date().toISOString(),
  };
  sendOk(res, health);
});
