import jwt from 'jsonwebtoken';
import { describe, expect, it } from 'vitest';
import {
  generateRefreshToken,
  hashRefreshToken,
  refreshTokenExpiry,
  signAccessToken,
  verifyAccessToken,
} from '../src/services/token.service.js';

describe('access tokens', () => {
  it('round-trips sub and role', () => {
    const token = signAccessToken({ sub: 'user-123', role: 'admin' });
    expect(verifyAccessToken(token)).toEqual({ sub: 'user-123', role: 'admin' });
  });

  it('rejects a token signed with a different secret', () => {
    const forged = jwt.sign({ role: 'admin' }, 'attacker-secret-attacker-secret!!', {
      subject: 'user-123',
    });
    expect(() => verifyAccessToken(forged)).toThrow(jwt.JsonWebTokenError);
  });

  it('rejects a tampered token', () => {
    const token = signAccessToken({ sub: 'user-123', role: 'user' });
    const [header = '', payload = '', signature = ''] = token.split('.');
    // Flip the payload — signature no longer matches
    const tamperedPayload = Buffer.from(
      JSON.stringify({ ...(jwt.decode(token) as object), role: 'admin' }),
    ).toString('base64url');
    expect(() => verifyAccessToken(`${header}.${tamperedPayload}.${signature}`)).toThrow();
    expect(payload).not.toBe(tamperedPayload);
  });
});

describe('refresh tokens', () => {
  it('generates unique, high-entropy tokens', () => {
    const a = generateRefreshToken();
    const b = generateRefreshToken();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThanOrEqual(64); // 48 bytes base64url
  });

  it('hashes deterministically and irreversibly', () => {
    const token = generateRefreshToken();
    expect(hashRefreshToken(token)).toBe(hashRefreshToken(token));
    expect(hashRefreshToken(token)).toHaveLength(64); // sha256 hex
    expect(hashRefreshToken(token)).not.toContain(token);
  });

  it('expires ~7 days out by default', () => {
    const deltaDays = (refreshTokenExpiry().getTime() - Date.now()) / 86_400_000;
    expect(deltaDays).toBeGreaterThan(6.9);
    expect(deltaDays).toBeLessThanOrEqual(7);
  });
});
