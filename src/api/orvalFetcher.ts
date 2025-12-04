const DEFAULT_API_BASE = 'http://v2991160.hosted-by-vdsina.ru';
const API_BASE =
  import.meta.env?.VITE_API_BASE_URL?.replace(/\/$/, '') ?? DEFAULT_API_BASE;

type FetcherOptions = RequestInit & {
  baseUrl?: string;
};

export async function orvalFetcher<TData>(
  path: string,
  options: FetcherOptions = {},
): Promise<TData> {
  const { baseUrl, headers, ...rest } = options;
  const targetBase = (baseUrl ?? API_BASE).replace(/\/$/, '');
  const url = path.startsWith('http') ? path : `${targetBase}${path}`;
  const normalizedHeaders = new Headers(headers);

  const response = await fetch(url, {
    credentials: 'include',
    ...rest,
    headers: normalizedHeaders,
  });

  const isEmpty = [204, 205, 304].includes(response.status);
  const text = isEmpty ? null : await response.text();

  if (!response.ok) {
    const message =
      (text && safeParseJson<{ message?: string }>(text)?.message) ||
      'Ошибка при запросе к серверу.';
    throw new Error(message);
  }

  return (text ? JSON.parse(text) : {}) as TData;
}

function safeParseJson<T>(text: string): T | null {
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

