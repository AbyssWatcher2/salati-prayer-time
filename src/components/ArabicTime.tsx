import { formatTimeAr } from '../lib/prayerTimes';

const ArabicDigits = '٠١٢٣٤٥٦٧٨٩';
export const arabicDigits = (value: string | number) =>
  String(value).replace(/\d/g, (digit) => ArabicDigits[Number(digit)]);

/** Keep the clock and its Arabic period together in any surrounding text. */
export function ArabicTime({ timestamp }: { timestamp: number }) {
  const [clock, period] = formatTimeAr(timestamp).split(' ');
  return <bdi className="salati-clock" dir="rtl"><bdi dir="ltr">{arabicDigits(clock)}</bdi> {period}</bdi>;
}
