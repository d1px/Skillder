import { describe, expect, it } from 'vitest';
import { emailEnabled, sendMatchEmail, sendWelcomeEmail } from '../src/services/email.service.js';

/**
 * SMTP_URL is unset under test, so the service runs on nodemailer's
 * jsonTransport: the exact same send path, but the message is serialised
 * instead of hitting a network. That makes the content assertable.
 */
interface JsonMail {
  to: { address: string; name: string }[];
  from: { address: string; name: string }[];
  subject: string;
  text: string;
}

const parse = (info: { message: string }): JsonMail => JSON.parse(info.message) as JsonMail;

describe('email service (log-only transport)', () => {
  it('is disabled without SMTP_URL but still exercises the send path', () => {
    expect(emailEnabled).toBe(false);
  });

  it('builds the welcome email', async () => {
    const mail = parse(
      (await sendWelcomeEmail('maya@test.dev', 'Maya Chen')) as { message: string },
    );

    expect(mail.to[0]?.address).toBe('maya@test.dev');
    expect(mail.subject).toBe('Welcome to Skillder');
    expect(mail.text).toContain('Hi Maya');
    expect(mail.text).toContain('Discover');
  });

  it('builds the match email with the partner name and a link', async () => {
    const mail = parse(
      (await sendMatchEmail('diego@test.dev', 'Diego Alvarez', 'Maya Chen')) as {
        message: string;
      },
    );

    expect(mail.to[0]?.address).toBe('diego@test.dev');
    expect(mail.subject).toContain('Maya Chen');
    expect(mail.text).toContain('/matches');
  });
});
