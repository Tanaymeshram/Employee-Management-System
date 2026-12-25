const API_BASE = import.meta.env.VITE_API_URL || '/api';

/** Error thrown for non-2xx API responses. Carries field-level errors. */
export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors || {};
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch (networkError) {
    throw new ApiError('Cannot reach the server. Is the backend running?', 0, {});
  }

  let body = null;
  try {
    body = await response.json();
  } catch (parseError) {
    body = null;
  }

  if (!response.ok) {
    const message =
      (body && body.message) ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, body && body.errors);
  }

  return body;
}

export async function fetchEmployees({ search = '', department = '' } = {}) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (department && department !== 'All') params.set('department', department);
  const query = params.toString();
  const body = await request(`/employees${query ? `?${query}` : ''}`);
  return body.data;
}

export async function fetchEmployeeStats() {
  const body = await request('/employees/stats');
  return body.data;
}

export async function fetchEmployeeById(id) {
  const body = await request(`/employees/${id}`);
  return body.data;
}

export async function createEmployee(payload) {
  const body = await request('/employees', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return body.data;
}

export async function updateEmployee(id, payload) {
  const body = await request(`/employees/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return body.data;
}

export async function deleteEmployee(id) {
  await request(`/employees/${id}`, { method: 'DELETE' });
}
