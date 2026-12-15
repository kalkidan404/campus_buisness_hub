export function resolveApiBase(
  baseUrl = import.meta.env.VITE_API_BASE_URL,
  legacyBase = import.meta.env.VITE_API_BASE,
) {
  const raw = (baseUrl || '').trim().replace(/\/+$/, '');
  if (raw) {
    return raw.endsWith('/api/v1') ? raw : `${raw}/api/v1`;
  }
  return (legacyBase || '/api/v1').trim().replace(/\/+$/, '') || '/api/v1';
}

const API_BASE = resolveApiBase();

let cachedCsrfToken = null;
let onUnauthenticatedHandler = null;

export function setUnauthenticatedHandler(fn) {
  onUnauthenticatedHandler = fn;
}

export class ApiError extends Error {
  constructor(status, code, message, fields = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

async function fetchCsrfToken() {
  const res = await fetch(`${API_BASE}/auth/csrf`, {
    method: 'GET',
    credentials: 'include',
  });
  if (!res.ok) {
    throw new ApiError(res.status, 'SERVER_ERROR', 'Unable to initialize security token.');
  }
  const data = await res.json();
  cachedCsrfToken = data.csrf_token;
  return cachedCsrfToken;
}

export function clearCsrfToken() {
  cachedCsrfToken = null;
}

async function request(method, path, { body, isFormData = false, retryCsrf = true, suppressAuthRedirect = false } = {}) {
  const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
  const headers = {};

  if (isMutating) {
    if (!cachedCsrfToken) {
      await fetchCsrfToken();
    }
    headers['X-CSRF-Token'] = cachedCsrfToken;
  }

  let payload = body;
  if (body !== undefined && !isFormData) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: 'include',
      headers,
      body: payload,
    });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Network error. Please check your connection.');
  }

  if (res.status === 204) {
    return null;
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const errObj = data?.error || {};
    const code = errObj.code || 'SERVER_ERROR';
    const message = errObj.message || 'Something went wrong.';
    const fields = errObj.fields || null;

    if (res.status === 403 && code === 'CSRF_FAILED' && retryCsrf && isMutating) {
      cachedCsrfToken = null;
      await fetchCsrfToken();
      return request(method, path, { body, isFormData, retryCsrf: false, suppressAuthRedirect });
    }

    if (res.status === 401 && code === 'UNAUTHENTICATED' && !suppressAuthRedirect && onUnauthenticatedHandler) {
      onUnauthenticatedHandler();
    }

    throw new ApiError(res.status, code, message, fields);
  }

  return data;
}

export const api = {
  get: (path, opts) => request('GET', path, opts),
  post: (path, body, opts) => request('POST', path, { ...opts, body }),
  put: (path, body, opts) => request('PUT', path, { ...opts, body }),
  patch: (path, body, opts) => request('PATCH', path, { ...opts, body }),
  del: (path, opts) => request('DELETE', path, opts),
  upload: (method, path, formData, opts) =>
    request(method, path, { ...opts, body: formData, isFormData: true }),
};
