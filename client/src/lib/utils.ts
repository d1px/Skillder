import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merges class names: clsx handles conditionals, tailwind-merge resolves
 * conflicts (`cn('px-2', 'px-4')` → `'px-4'`) so component variants can be
 * overridden cleanly from the outside.
 */
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
