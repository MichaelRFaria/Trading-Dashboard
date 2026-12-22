// convert ISO String date to JavaScript Date object
export function parseISOStringToDate(date: string): string {
  return new Date(date).toLocaleString();
}
