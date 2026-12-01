// Internal pre-release gate. Never substitute 2026 payroll rules for 2027.
import {calculateNet2026} from '../net2026.mjs';
export function calculateForYear(year, inputs) {
  if (year === 2026) return calculateNet2026(inputs);
  if (year === 2027) throw new RangeError('2027 payroll unavailable: final BMF PAP and independent official scenario comparisons required');
  throw new RangeError('Unsupported payroll year');
}
