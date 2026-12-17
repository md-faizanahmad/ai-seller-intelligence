const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_BASE_URL) {
  throw new Error('NEXT_PUBLIC_API_URL is not configured');
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly data?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type ApiRequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  token?: string;
};

async function request<T>(
  endpoint: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { body, token, headers: customHeaders, ...requestOptions } = options;

  const headers = new Headers(customHeaders);

  if (body !== undefined && !(body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...requestOptions,
    headers,
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });

  const contentType = response.headers.get('content-type');
  const isJson = contentType?.includes('application/json');

  const data: unknown =
    response.status === 204
      ? undefined
      : isJson
        ? await response.json()
        : await response.text();

  if (!response.ok) {
    const message =
      typeof data === 'object' && data !== null && 'message' in data
        ? Array.isArray(data.message)
          ? data.message.join(', ')
          : String(data.message)
        : response.statusText || 'Something went wrong';

    throw new ApiError(message, response.status, data);
  }

  return data as T;
}

export const apiClient = {
  get<T>(endpoint: string, token?: string): Promise<T> {
    return request<T>(endpoint, {
      method: 'GET',
      token,
    });
  },

  post<T>(endpoint: string, body?: unknown, token?: string): Promise<T> {
    return request<T>(endpoint, {
      method: 'POST',
      body,
      token,
    });
  },

  patch<T>(endpoint: string, body?: unknown, token?: string): Promise<T> {
    return request<T>(endpoint, {
      method: 'PATCH',
      body,
      token,
    });
  },

  delete<T>(endpoint: string, token?: string): Promise<T> {
    return request<T>(endpoint, {
      method: 'DELETE',
      token,
    });
  },
};
