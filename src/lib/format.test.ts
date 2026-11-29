import { describe, expect, it } from 'vitest';

import { formatDayLabel, formatDuration, formatRelative, utcOffsetLabel } from './format';

describe('formatDayLabel', () => {
  it('keeps the calendar day regardless of the runtime timezone', () => {
    // Parsing "2026-11-23" with `new Date()` would yield 22 Nov west of UTC.
    expect(formatDayLabel('2026-11-23')).toMatch(/23/);
  });

  it('returns unparseable input unchanged', () => {
    expect(formatDayLabel('not-a-date')).toBe('not-a-date');
  });
});

describe('utcOffsetLabel', () => {
  it('reads the offset the API wrote the timestamp in', () => {
    expect(utcOffsetLabel('2026-11-27T23:59:59.999999+05:30')).toBe('UTC+05:30');
    expect(utcOffsetLabel('2026-11-27T23:59:59-08:00')).toBe('UTC-08:00');
  });

  it('names UTC itself plainly and gives up on timestamps without an offset', () => {
    expect(utcOffsetLabel('2026-11-27T23:59:59Z')).toBe('UTC');
    expect(utcOffsetLabel('2026-11-27T23:59:59+00:00')).toBe('UTC');
    expect(utcOffsetLabel('2026-11-27T23:59:59')).toBeNull();
  });
});

describe('formatDuration', () => {
  const now = Date.parse('2026-11-28T12:00:00Z');

  it.each([
    ['2026-11-28T11:35:00Z', '25 min'],
    ['2026-11-28T09:30:00Z', '2 h 30 min'],
    ['2026-11-25T08:00:00Z', '3 d 4 h'],
    ['2026-11-26T12:00:00Z', '2 d'],
    ['2026-11-28T12:05:00Z', '0 min'], // clock skew never produces negatives
  ])('%s -> %s', (from, expected) => {
    expect(formatDuration(from, now)).toBe(expected);
  });
});

describe('formatRelative', () => {
  it('collapses tiny differences to "just now"', () => {
    const now = Date.now();
    expect(formatRelative(new Date(now - 2_000), now)).toBe('just now');
  });
});
