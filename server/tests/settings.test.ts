import { type ApiEnvelope, type AppSettingsDto, type AuthResponse } from '@skillder/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { User } from '../src/models/user.model.js';

const app = createApp();

const PASSWORD = 'Password-123';

const register = async (name: string, email: string): Promise<{ token: string; id: string }> => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email, password: PASSWORD });
  const data = (res.body as ApiEnvelope<AuthResponse>).data as AuthResponse;
  return { token: data.accessToken, id: data.user.id };
};

const makeAdmin = async (): Promise<{ token: string }> => {
  const { id } = await register('Admin', 'admin@test.dev');
  await User.updateOne({ _id: id }, { role: 'admin' });
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@test.dev', password: PASSWORD });
  return { token: ((res.body as ApiEnvelope<AuthResponse>).data as AuthResponse).accessToken };
};

const getSettings = async (): Promise<AppSettingsDto> => {
  const res = await request(app).get('/api/settings');
  return (res.body as ApiEnvelope<AppSettingsDto>).data as AppSettingsDto;
};

describe('app settings / forced theme', () => {
  it('defaults to "users choose" and is publicly readable', async () => {
    const res = await request(app).get('/api/settings');
    expect(res.status).toBe(200);
    expect((res.body as ApiEnvelope<AppSettingsDto>).data).toEqual({ forcedTheme: null });
  });

  it('only an admin can force a theme', async () => {
    const user = await register('User', 'user@test.dev');
    const denied = await request(app)
      .patch('/api/admin/theme')
      .set('Authorization', `Bearer ${user.token}`)
      .send({ forcedTheme: 'dark' });
    expect(denied.status).toBe(403);

    const admin = await makeAdmin();
    const ok = await request(app)
      .patch('/api/admin/theme')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ forcedTheme: 'dark' });
    expect(ok.status).toBe(200);

    expect(await getSettings()).toEqual({ forcedTheme: 'dark' });

    // Handing the choice back.
    await request(app)
      .patch('/api/admin/theme')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ forcedTheme: null });
    expect(await getSettings()).toEqual({ forcedTheme: null });
  });

  it('rejects a bogus theme value', async () => {
    const admin = await makeAdmin();
    const res = await request(app)
      .patch('/api/admin/theme')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ forcedTheme: 'sepia' });
    expect(res.status).toBe(400);
  });
});
