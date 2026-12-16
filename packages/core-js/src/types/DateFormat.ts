import { StringFormat } from './StringFormat.js';
import { InvalidInputError } from '../errors/index.js';
import { CoreType } from '../CoreType.js';

/**
 * A calendar day in ISO 8601 form, YYYY-MM-DD, in UTC.
 */
export class DateFormat extends StringFormat<DateFormat> {
  private static _coreType: ReturnType<typeof CoreType.get> | null = null;

  private static get coreType() {
    if (!DateFormat._coreType) DateFormat._coreType = CoreType.get('date');
    return DateFormat._coreType;
  }

  private static _pattern: RegExp | null = null;

  private static get pattern() {
    if (!DateFormat._pattern) DateFormat._pattern = new RegExp(DateFormat.coreType.pattern as string);
    return DateFormat._pattern;
  }

  private date: Date;

  /**
   * Today, the given `Date`, or the given YYYY-MM-DD string. A string must name a day that is on the calendar: it is
   * refused, not moved, when JavaScript would roll it over into the next month (2030-02-30 into 2030-03-02) or cannot
   * read it at all (2030-02-32, 2030-13-01), so a value always reads back as it was given.
   * @throws InvalidInputError for a string that is not such a day, or a `Date` that is not a valid date
   */
  constructor(date?: string | Date) {
    super();
    if (date === undefined) {
      this.date = new Date();
      this.date.setUTCHours(0, 0, 0, 0);
    } else if (date instanceof Date) {
      if (Number.isNaN(date.getTime())) {
        throw new InvalidInputError('date', String(date), DateFormat.examples());
      }
      this.date = date;
    } else {
      if (!DateFormat.pattern.test(date)) {
        throw new InvalidInputError('date', date, DateFormat.examples());
      }
      this.date = new Date(date);
      if (Number.isNaN(this.date.getTime()) || this.date.toISOString().slice(0, 10) !== date) {
        throw new InvalidInputError('date', date, DateFormat.examples());
      }
      this.date.setUTCHours(0, 0, 0, 0);
    }
  }

  static description() {
    return this.coreType.description;
  }

  static examples(): Array<string> {
    return this.coreType.examples.map((example) => example.toString());
  }

  static async parse(input: string): Promise<DateFormat> {
    return new DateFormat(input);
  }

  toString(): string {
    return this.date.toISOString().slice(0, 10);
  }

  equals(other?: any): boolean {
    return other && other instanceof DateFormat && other.date === this.date;
  }

  toDate(): Date {
    return this.date;
  }
}
