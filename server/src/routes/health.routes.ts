import { type HealthStatus } from '@skillder/shared';
import { Router } from 'express';
import mongoose from 'mongoose';
import { sendOk } from '../utils/respond.js';

export const healthRouter: Router = Router();

/**
 * Liveness and readiness in one.
 *
 * The STATUS CODE is the part that matters: orchestrators (Azure App Service,
 * Kubernetes, a load balancer) route on it and ignore the body. If the database
 * is unreachable this instance cannot serve a single useful request, so it
 * answers 503 and gets pulled out of rotation, instead of staying in and
 * failing every request it receives. The body still says what is wrong, for
 * whoever is reading it.
 */
healthRouter.get('/', (_req, res) => {
  const dbConnected = mongoose.connection.readyState === mongoose.ConnectionStates.connected;

  const health: HealthStatus = {
    status: 'up',
    uptime: process.uptime(),
    db: dbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  };

  sendOk(res, health, dbConnected ? 'OK' : 'Database unreachable', dbConnected ? 200 : 503);
});
