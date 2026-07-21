/**
 * The one JSON shape every Skillder API endpoint returns, success or failure.
 * Success:  { success: true,  data: {...}, message: 'OK',        error: null }
 * Failure:  { success: false, data: null,  message: 'Not found', error: { code: 404, details: null } }
 */
export interface ApiEnvelope<T> {
  success: boolean;
  data: T | null;
  message: string;
  error: ApiErrorShape | null;
}

export interface ApiErrorShape {
  code: number;
  details: unknown;
}

/**
 * Access roles. Premium is intentionally NOT a role, it is a subscription
 * flag on the user document, so upgrading/downgrading never touches
 * authorization logic.
 */
export const USER_ROLES = ['user', 'admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** Payload of GET /api/health */
export interface HealthStatus {
  status: 'up';
  uptime: number;
  db: 'connected' | 'disconnected';
  timestamp: string;
}

export * from './auth.js';
export * from './profile.js';
export * from './listing.js';
export * from './swipe.js';
export * from './chat.js';
export * from './session.js';
export * from './billing.js';
export * from './admin.js';
export * from './notification.js';
export * from './report.js';
export * from './badge.js';
export * from './certificate.js';
export * from './settings.js';
