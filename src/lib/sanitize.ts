/** Strip HTML tags and collapse whitespace for safe text storage and display. */
export function sanitizePlainText(input: string, maxLength: number): string {
  const stripped = input
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
  return stripped.replace(/\s+/g, " ");
}
