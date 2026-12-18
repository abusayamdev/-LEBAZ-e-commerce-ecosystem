import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** shadcn/ui classname helper (byte-exact convention used by all components). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
