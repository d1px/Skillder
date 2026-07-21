import { type CompletionCertificateDto } from '@skillder/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { useCertificate } from './api';
import { CertificatePage } from './certificate-page';

vi.mock('./api', () => ({ useCertificate: vi.fn() }));

const mockedCert = vi.mocked(useCertificate);

const cert: CompletionCertificateDto = {
  id: 'abc123def456',
  sessionId: 's1',
  recipientName: 'Maya Chen',
  mentorName: 'Diego Alvarez',
  skill: 'Spanish',
  completedAt: '2026-07-21T10:00:00.000Z',
};

// A real route supplies the :id param — no need to mock react-router.
const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/app/certificates/abc123def456']}>
      <Routes>
        <Route path="/app/certificates/:id" element={<CertificatePage />} />
      </Routes>
    </MemoryRouter>,
  );

describe('CertificatePage', () => {
  it('renders the diploma with recipient, skill, mentor and serial', () => {
    mockedCert.mockReturnValue({
      data: cert,
      isPending: false,
      isError: false,
    } as ReturnType<typeof useCertificate>);

    renderPage();

    expect(screen.getByRole('heading', { name: 'Maya Chen' })).toBeInTheDocument();
    expect(screen.getByText('Spanish')).toBeInTheDocument();
    expect(screen.getByText('Diego Alvarez')).toBeInTheDocument();
    expect(screen.getByText('abc123def456')).toBeInTheDocument();
  });

  it('the download button triggers the browser print dialog', async () => {
    mockedCert.mockReturnValue({
      data: cert,
      isPending: false,
      isError: false,
    } as ReturnType<typeof useCertificate>);
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);

    renderPage();
    await userEvent.click(screen.getByRole('button', { name: /download pdf/i }));

    expect(print).toHaveBeenCalledOnce();
    print.mockRestore();
  });

  it('shows a not-found state when the certificate is missing', () => {
    mockedCert.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
    } as ReturnType<typeof useCertificate>);

    renderPage();

    expect(screen.getByText(/could not be found/i)).toBeInTheDocument();
  });
});
