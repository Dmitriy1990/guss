export function withAuth(token: string | null, init?: RequestInit): RequestInit | undefined {
  if (!token && !init) {
    return undefined;
  }

  if (!token) {
    return init;
  }

  const headers = new Headers(init?.headers as HeadersInit | undefined);
  headers.set('Authorization', `Bearer ${token}`);

  return {
    ...init,
    headers,
  };
}

