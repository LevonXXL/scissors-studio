import { publicAssetUrl } from '@/config/urls';

const HOLIDAY_LOGO_FROM = '2026-12-30';
const HOLIDAY_LOGO_UNTIL_EXCLUSIVE = '2027-01-08';

/** Automatically use the permanent logo again from January 8, Moscow time. */
export function seasonalLogoUrl(regularPath: string, holidayPath: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Moscow',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const moscowDate = `${values.year}-${values.month}-${values.day}`;
  const useHolidayLogo = moscowDate >= HOLIDAY_LOGO_FROM && moscowDate < HOLIDAY_LOGO_UNTIL_EXCLUSIVE;

  return publicAssetUrl(useHolidayLogo ? holidayPath : regularPath);
}
