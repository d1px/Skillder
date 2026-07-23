import { APP_THEMES, type AppTheme } from '@skillder/shared';
import { model, Schema, type HydratedDocument } from 'mongoose';

/**
 * App wide settings, a singleton document (key 'app', unique index). Holding
 * settings in the DB (not env) lets the admin change them at runtime and have
 * every node pick them up.
 */
export interface IAppSettings {
  key: string;
  forcedTheme: AppTheme | null;
  createdAt: Date;
  updatedAt: Date;
}

export type AppSettingsDocument = HydratedDocument<IAppSettings>;

const appSettingsSchema = new Schema<IAppSettings>(
  {
    key: { type: String, required: true, unique: true, default: 'app' },
    forcedTheme: { type: String, enum: [...APP_THEMES, null], default: null },
  },
  { timestamps: true },
);

export const AppSettings = model<IAppSettings>('AppSettings', appSettingsSchema);
