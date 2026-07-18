import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PaymentModal } from './payment-modal';

const onPay = vi.fn();

const renderModal = () =>
  render(<PaymentModal open onClose={vi.fn()} onPay={onPay} paying={false} error={null} />);

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers({ shouldAdvanceTime: true });
});
afterEach(() => {
  vi.useRealTimers();
});

const fill = async (user: ReturnType<typeof userEvent.setup>, number: string) => {
  await user.type(screen.getByPlaceholderText('Jane Appleseed'), 'Jane Appleseed');
  await user.type(screen.getByPlaceholderText('4242 4242 4242 4242'), number);
  await user.type(screen.getByPlaceholderText('MM/YY'), '1230');
  await user.type(screen.getByPlaceholderText('123'), '123');
};

describe('PaymentModal', () => {
  it('blocks an invalid (non-Luhn) card and never authorises', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderModal();

    await fill(user, '1234123412341234'); // fails the Luhn check
    await user.click(screen.getByRole('button', { name: /upgrade/i }));

    expect(await screen.findByText('Enter a valid card number')).toBeInTheDocument();
    await vi.advanceTimersByTimeAsync(3000);
    expect(onPay).not.toHaveBeenCalled();
  });

  it('authorises a valid card and then triggers payment', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderModal();

    await fill(user, '4242424242424242'); // valid Luhn
    await user.click(screen.getByRole('button', { name: /upgrade/i }));

    // The simulated gateway holds for ~2.4s before the real subscribe fires.
    expect(onPay).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(2500);
    expect(onPay).toHaveBeenCalledTimes(1);
  });
});
