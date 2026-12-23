export function normalizePhoneNumber(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('+')) {
    const digits = trimmed.slice(1).replace(/\D/g, '');
    return /^[1-9]\d{7,14}$/.test(digits) ? '+' + digits : null;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.startsWith('234') && digits.length === 13) return '+' + digits;
  if (digits.startsWith('0') && digits.length === 11) return '+234' + digits.slice(1);
  if (digits.length === 10) return '+234' + digits;
  return null;
}