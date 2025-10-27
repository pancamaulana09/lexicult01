// utils/formatTime.ts

/**
 * Converts a timestamp or Date object into a human-readable time string.
 * Example: "14:35", "02:15 PM"
 * 
 * @param date - Date object or timestamp (number)
 * @param options - Optional Intl.DateTimeFormat options
 * @returns Formatted time string
 */
export function formatTime(
  date: Date | number,
  options?: Intl.DateTimeFormatOptions
): string {
  const d = typeof date === 'number' ? new Date(date) : date;

  // Default: 24-hour time (HH:mm)
  const defaultOptions: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  };

  return d.toLocaleTimeString(undefined, { ...defaultOptions, ...options });
}
