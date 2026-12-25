const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+]?[\d\s().-]{7,20}$/;

export const DEFAULT_DEPARTMENTS = [
  'Engineering',
  'Human Resources',
  'Finance',
  'Marketing',
  'Sales',
  'Operations',
  'Design',
  'Legal',
];

/**
 * Mirrors the backend validation rules so the user gets instant feedback and
 * the API still rejects anything that slips through.
 */
export function validateEmployee(values) {
  const errors = {};

  if (!values.name || !values.name.trim()) {
    errors.name = 'Name is required';
  } else if (values.name.trim().length < 2 || values.name.trim().length > 80) {
    errors.name = 'Name must be between 2 and 80 characters';
  }

  if (!values.email || !values.email.trim()) {
    errors.email = 'Email is required';
  } else if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Enter a valid email address';
  }

  if (!values.phone || !values.phone.trim()) {
    errors.phone = 'Phone is required';
  } else if (!PHONE_REGEX.test(values.phone.trim())) {
    errors.phone = 'Enter a valid phone number (7-20 digits)';
  }

  if (!values.department || !values.department.trim()) {
    errors.department = 'Department is required';
  }

  if (!values.designation || !values.designation.trim()) {
    errors.designation = 'Designation is required';
  }

  if (!values.joiningDate) {
    errors.joiningDate = 'Joining date is required';
  } else if (Number.isNaN(new Date(values.joiningDate).getTime())) {
    errors.joiningDate = 'Enter a valid date';
  } else if (new Date(values.joiningDate) > new Date()) {
    errors.joiningDate = 'Joining date cannot be in the future';
  }

  return errors;
}

export function formatDate(isoDate) {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
