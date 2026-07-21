import { z } from 'zod';

/**
 * App-wide settings the admin controls. `forcedTheme` overrides every user's
 * personal light/dark choice while set; null hands the choice back to users.
 */

export const APP_THEMES = ['light', 'dark'] as const;
export type AppTheme = (typeof APP_THEMES)[number];

export interface AppSettingsDto {
  forcedTheme: AppTheme | null;
}

/** PATCH /api/admin/theme */
export const updateForcedThemeSchema = z.object({
  forcedTheme: z.enum(APP_THEMES).nullable(),
});
export type UpdateForcedThemeInput = z.infer<typeof updateForcedThemeSchema>;
