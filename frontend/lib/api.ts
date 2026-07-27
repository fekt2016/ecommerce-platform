const API_BASE = '/api/v1';

export async function api<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const isFormData = options.body instanceof FormData;

  const headers: Record<string, string> = {};
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    credentials: 'include',
    headers: { ...headers, ...(options.headers as Record<string, string>) },
    ...options,
  });

  const data = await res.json();

  if (!res.ok) {
    const message = data.error || (data.errors?.length ? data.errors.join(', ') : 'Request failed');
    throw new Error(message);
  }

  return data;
}
