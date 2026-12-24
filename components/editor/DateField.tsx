import { Field, Select } from '../global/Field';
import { months, parseDate } from '../../src/lib/resume';

const thisYear = new Date().getFullYear();
const years = Array.from({ length: thisYear + 7 - 1960 }, (_, index) => String(thisYear + 6 - index));

/** A month and a year. The month is optional, which suits education and awards. */
export function DateField({ label, value, onChange }: { label: string; value?: string; onChange: (value: string) => void }) {
  const { month, year } = parseDate(value);
  return (
    <Field label={label}>
      <div className="grid grid-cols-2 gap-2">
        <Select aria-label={`${label}: month`} value={month} disabled={!year} onChange={(event) => onChange(`${event.target.value} ${year}`.trim())}>
          <option value="">Month</option>
          {months.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </Select>
        <Select
          aria-label={`${label}: year`}
          value={year}
          onChange={(event) => onChange(event.target.value && `${month} ${event.target.value}`.trim())}
          className="order-first"
        >
          <option value="">Year</option>
          {years.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </Select>
      </div>
    </Field>
  );
}
