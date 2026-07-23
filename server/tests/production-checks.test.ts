import { describe, expect, it } from 'vitest';
import {
  productionReadinessErrors,
  type ProductionCheckInput,
} from '../src/config/production-checks.js';

const DEV_SECRET = 'skillder-dev-access-secret-change-me-in-production!!';

/** A fully configured production environment. */
const ready = (over: Partial<ProductionCheckInput> = {}): ProductionCheckInput => ({
  MONGO_URI: 'mongodb+srv://user:pw@cluster0.abcde.mongodb.net/skillder',
  CLIENT_ORIGIN: 'https://skillder.example.com',
  SMTP_URL: 'smtp://user:pw@smtp.example.com:587',
  CLOUDINARY_URL: 'cloudinary://key:secret@cloudname',
  JWT_ACCESS_SECRET: 'a'.repeat(48),
  ALLOW_INCOMPLETE_PRODUCTION: false,
  ...over,
});

const messages = (input: ProductionCheckInput): string =>
  productionReadinessErrors(input, DEV_SECRET).join('\n');

describe('production readiness', () => {
  it('passes when every managed service is configured', () => {
    expect(productionReadinessErrors(ready(), DEV_SECRET)).toEqual([]);
  });

  it('refuses the development JWT secret', () => {
    expect(messages(ready({ JWT_ACCESS_SECRET: DEV_SECRET }))).toContain('JWT_ACCESS_SECRET');
  });

  it('catches a database still pointed at localhost', () => {
    expect(messages(ready({ MONGO_URI: 'mongodb://localhost:27017/skillder' }))).toContain(
      'MONGO_URI',
    );
    expect(messages(ready({ MONGO_URI: 'mongodb://127.0.0.1:27017/skillder' }))).toContain(
      'MONGO_URI',
    );
  });

  it('catches a client origin still pointed at localhost', () => {
    expect(messages(ready({ CLIENT_ORIGIN: 'http://localhost:5173' }))).toContain('CLIENT_ORIGIN');
  });

  it('catches missing SMTP, because email would silently do nothing', () => {
    expect(messages(ready({ SMTP_URL: '' }))).toContain('SMTP_URL');
  });

  it('catches missing Cloudinary, because uploads would be lost on restart', () => {
    expect(messages(ready({ CLOUDINARY_URL: '' }))).toContain('CLOUDINARY_URL');
  });

  it('does not mistake a real host that merely contains "local" for localhost', () => {
    expect(
      productionReadinessErrors(
        ready({ CLIENT_ORIGIN: 'https://local-skills.example.com' }),
        DEV_SECRET,
      ),
    ).toEqual([]);
  });

  describe('ALLOW_INCOMPLETE_PRODUCTION', () => {
    it('waives the managed service checks', () => {
      const incomplete = ready({
        MONGO_URI: 'mongodb://localhost:27017/skillder',
        SMTP_URL: '',
        CLOUDINARY_URL: '',
        ALLOW_INCOMPLETE_PRODUCTION: true,
      });
      expect(productionReadinessErrors(incomplete, DEV_SECRET)).toEqual([]);
    });

    it('never waives the JWT secret check', () => {
      const unsafe = ready({
        JWT_ACCESS_SECRET: DEV_SECRET,
        ALLOW_INCOMPLETE_PRODUCTION: true,
      });
      expect(messages(unsafe)).toContain('JWT_ACCESS_SECRET');
    });
  });
});
