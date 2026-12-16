import { StringFormat } from './StringFormat.js';
import { InvalidInputError } from '../errors/index.js';
import { CoreType } from '../CoreType.js';

/**
 * A point in time in ISO 8601 form, in UTC: YYYY-MM-DDThh:mm:ss, optionally with fractional seconds, and Z.
 */
export class DateTime extends StringFormat<DateTime> {
  private static _coreType: ReturnType<typeof CoreType.get> | null = null;

  private static get coreType() {
    if (!DateTime._coreType) DateTime._coreType = CoreType.get('date-time');
    return DateTime._coreType;
  }

  private static _pattern: RegExp | null = null;

  private static get pattern() {
    if (!DateTime._pattern) DateTime._pattern = new RegExp(DateTime.coreType.pattern as string);
    return DateTime._pattern;
  }

  private date: Date;

  /**
   * Now, the given `Date`, or the given ISO 8601 string in UTC. A string must name a moment that is on the calendar
   * and the clock: it is refused, not moved, when JavaScript would roll any part of it over (2030-02-30 into March,
   * 24:00 into the next day) or cannot read it at all (2030-02-32, 2030-13-01), so a value always reads back as it
   * was given, apart from fractional seconds, which are kept to the millisecond.
   * @throws InvalidInputError for a string that is not such a moment, or a `Date` that is not a valid date
   */
  constructor(date?: string | Date) {
    super();
    if (date === undefined) {
      this.date = new Date();
    } else if (date instanceof Date) {
      if (Number.isNaN(date.getTime())) {
        throw new InvalidInputError('date-time', String(date), DateTime.examples());
      }
      this.date = date;
    } else {
      if (!DateTime.pattern.test(date)) {
        throw new InvalidInputError('date-time', date, DateTime.examples());
      }
      this.date = new Date(date);
      if (Number.isNaN(this.date.getTime()) || this.date.toISOString().slice(0, 19) !== date.slice(0, 19)) {
        throw new InvalidInputError('date-time', date, DateTime.examples());
      }
    }
  }

  static description() {
    return this.coreType.description;
  }

  static examples(): Array<string> {
    return this.coreType.examples.map((example) => example.toString());
  }

  static async parse(input: string): Promise<DateTime> {
    return new DateTime(input);
  }

  toString(): string {
    return this.date.toISOString();
  }

  equals(other?: any): boolean {
    return other && other instanceof DateTime && other.date === this.date;
  }

  toDate(): Date {
    return this.date;
  }
}
