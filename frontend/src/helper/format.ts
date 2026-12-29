// convert ISO String date to JavaScript Date object
export function parseISOStringToDate(date: string): string {
  return new Date(date).toLocaleString();
}

// capitilises the first letter of each word in a given string (or null if the string is undefined)
export function capitaliseWords(str?: string | null): string {
  return str?.replace(/\b\w/g, (char) => char.toUpperCase()) ?? '';
}