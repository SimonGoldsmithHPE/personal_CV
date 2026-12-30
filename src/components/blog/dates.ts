const LONG = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const SHORT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** "2027-01-14" as "14 January 2027". */
export const longDate = (day: string) => LONG.format(new Date(`${day}T00:00:00Z`));

/** "2027-01-14" as "14 Jan 2027", for where room is tight. */
export const shortDate = (day: string) => SHORT.format(new Date(`${day}T00:00:00Z`));
