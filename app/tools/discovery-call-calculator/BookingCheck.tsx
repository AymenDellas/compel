'use client';

import { useState } from 'react';
import { useToolResult } from '@/components/useToolResult';

const sample = ['200', '30', '6'];
const labels = ['Visitors to the offer', 'People who opened the calendar', 'People who confirmed a time'];
const fraction = (n: number, d: number) => d ? Number((n * 100 / d).toFixed(2)) + '%' : 'No base';

export default function BookingCheck() {
  const [values, setValues] = useState(sample);
  const [visitors, opens, booked] = values.map(Number);
  const example = values === sample;
  const error = values.some(v => !v.trim()) ? 'Fill in all three counts to see the results.'
    : values.some(v => !/^\d+$/.test(v) || !Number.isSafeInteger(Number(v))) ? 'Use whole numbers, including zero.'
    : opens > visitors ? 'Count each visitor once. Calendar visitors can’t exceed offer visitors.'
    : booked > opens ? 'Confirmed callers can’t exceed the number who opened the calendar.'
    : '';
  useToolResult(!error && !example);
  const checks = [
    ['Opened the calendar', opens, visitors],
    ['Completed a booking', booked, opens],
    ['Overall booking rate', booked, visitors],
  ] as const;
  return <div className="booking-check" data-clarity-mask="true">
    <fieldset>
      <legend>Discovery call calculator</legend>
      {labels.map((label, index) =>
        <label key={label}>{label}
          <input inputMode="numeric" type="text" autoComplete="off" value={values[index]}
            aria-describedby="booking-status"
            onChange={e => setValues(values.map((v, i) => i === index ? e.target.value : v))} />
        </label>
      )}
      <div>
        <button type="button" onClick={() => setValues(['', '', ''])}>Clear counts</button>
        <button type="button" onClick={() => setValues(sample)}>Use example</button>
      </div>
    </fieldset>
    <section aria-live="polite" aria-atomic="true" id="booking-status">
      <h2>{example ? 'Example results' : 'Your results'}</h2>
      {error ? <p>{error}</p> : <>
        {checks.map(([label, n, d]) => <div key={label}>
          <span>{label}</span><strong>{fraction(n,d)}</strong>
        </div>)}
        <p>{!visitors ? 'No visits to compare yet. Check the visitor count for the same period as your calendar data.'
         : !opens ? 'Nobody opened the calendar. Check the invitation and try the link on your phone.'
         : opens === booked ? 'Everyone who opened the calendar confirmed a time. Next, check how many attended.'
         : <><b>{opens - booked} of {opens}</b> opened the calendar without booking. Try finding a time on your phone and check the questions that follow.</>}</p>
        {(!visitors || !opens) && <small>“No base” means the starting count was zero, so there’s no rate to calculate.</small>}
      </>}
    </section>
  </div>;
}
