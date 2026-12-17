/**
 * Extracts a clean user-facing error message from an Axios/API or JS Error.
 */
export function getApiErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (!err) return fallback;
  return (
    err.response?.data?.error?.message ||
    err.response?.data?.message ||
    (typeof err.message === 'string' && err.message.trim() ? err.message : '') ||
    fallback
  );
}

/**
 * Formats a doctor name or doctor record consistently with a single leading title (e.g. "Dr. Jane Doe").
 */
export function formatDoctorName(doctorOrName, fallback = 'Doctor') {
  if (!doctorOrName) return fallback;

  if (typeof doctorOrName === 'string') {
    const trimmed = doctorOrName.trim();
    if (!trimmed) return fallback;
    return /^(dr\.?|prof\.?)\s+/i.test(trimmed) ? trimmed : `Dr. ${trimmed}`;
  }

  const rawName =
    doctorOrName.name ||
    (typeof doctorOrName.userId === 'object' && doctorOrName.userId !== null
      ? doctorOrName.userId.name
      : '') ||
    doctorOrName.doctorName ||
    '';

  const trimmed = String(rawName).trim();
  if (!trimmed) return fallback;
  if (/^(dr\.?|prof\.?)\s+/i.test(trimmed)) return trimmed;

  const title = (doctorOrName.title || 'Dr.').trim();
  return `${title} ${trimmed}`;
}
