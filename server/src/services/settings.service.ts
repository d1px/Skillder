import { type AppSettingsDto, type AppTheme } from '@skillder/shared';
import { logger } from '../config/logger.js';
import { AppSettings } from '../models/app-settings.model.js';
import { emitToAll } from '../socket/registry.js';

const toDto = (forcedTheme: AppTheme | null): AppSettingsDto => ({ forcedTheme });

/** Current app-wide settings; the singleton defaults to "users choose". */
export const getAppSettings = async (): Promise<AppSettingsDto> => {
  const doc = await AppSettings.findOne({ key: 'app' });
  return toDto(doc?.forcedTheme ?? null);
};

/**
 * Admin control: force one theme on every user (or null to hand the choice
 * back). Persisted for future loads AND broadcast live, so everyone currently
 * in the app switches on the spot.
 */
export const setForcedTheme = async (forcedTheme: AppTheme | null): Promise<AppSettingsDto> => {
  await AppSettings.updateOne({ key: 'app' }, { $set: { forcedTheme } }, { upsert: true });

  logger.info({ forcedTheme }, 'App-wide theme changed by admin');
  emitToAll('settings:theme', { forcedTheme });

  return toDto(forcedTheme);
};
