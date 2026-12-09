const API_URL = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/+$/, '');
export class ApiError extends Error {
  constructor(message, status) { super(message); this.name = 'ApiError'; this.status = status; }
}
export function queryString(filters = {}) {
  const params = new URLSearchParams();
  for (const [key,value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== '' && value !== 'Semua') params.set(key,String(value));
  }
  return params.size ? '?' + params : '';
}
let resolveCustomerToken;
export function configureCustomerTransport(resolver) { resolveCustomerToken = resolver; }
async function responseFor(endpoint, { token, customer = false, body, signal, ...options } = {}) {
  if (customer && resolveCustomerToken) token = await resolveCustomerToken(token);

  const headers = new Headers(options.headers);
  if (token) headers.set('Authorization', 'Bearer ' + token);
  if (body !== undefined) headers.set('Content-Type','application/json');
  let response = await fetch(API_URL + endpoint, {
    ...options, headers, body: body === undefined ? undefined : JSON.stringify(body), signal
  });
  // A 401 from the customer extractor occurs before a handler mutates data.
  // Never retry timeouts/network errors or arbitrary server failures.
  if (response.status === 401 && customer && resolveCustomerToken) {
    token = await resolveCustomerToken(token, true);
    headers.set('Authorization', 'Bearer ' + token);
    response = await fetch(API_URL + endpoint, {
      ...options, headers, body: body === undefined ? undefined : JSON.stringify(body), signal
    });
  }
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new ApiError(data.error || data.message || 'Permintaan gagal (HTTP ' + response.status + ')', response.status);
  }
  return response;
}
export async function apiRequest(endpoint, options) {
  return (await responseFor(endpoint, options)).json();
}
export async function downloadCsv(endpoint, token, filename) {
  const response = await responseFor(endpoint, { token });
  const url = URL.createObjectURL(await response.blob());
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = filename;
  document.body.appendChild(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url),1000);
}
