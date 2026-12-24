/** A student ID is exactly 9 digits, nothing else. */
export function isValidStudentId(value: string): boolean {
  return /^\d{9}$/.test(value);
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
