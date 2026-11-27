/** Convert the UI's 12-hour time to minutes after midnight. */
export function minutesAfterMidnight(value: string): number {
  const match = /^(\d{1,2}):(\d{2})\s*(am|pm)$/i.exec(value.trim());
  if (!match) throw new Error(`Unrecognised departure time: "${value}"`);
  const [, hourText, minuteText, period] = match;
  const hour = Number(hourText);
  const minute = Number(minuteText);
  if (hour < 1 || hour > 12 || minute > 59) {
    throw new Error(`Invalid departure time: "${value}"`);
  }
  return (hour % 12) * 60 + minute + (period.toLowerCase() === 'pm' ? 720 : 0);
}

/** Preserve displayed order. Do not sort: that would conceal an ordering defect. */
export function departureGaps(times: string[]): number[] {
  const minutes = times.map(minutesAfterMidnight);
  return minutes.slice(1).map((time, index) => time - minutes[index]);
}
