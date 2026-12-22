import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;
const AUTH_COOKIE_NAME = 'seller_access_token';

type RouteContext = {
  params: Promise<{
    path: string[];
  }>;
};

async function proxyRequest(request: NextRequest, context: RouteContext) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: 'API URL is not configured' },
      { status: 500 },
    );
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { path } = await context.params;
    const endpoint = path.map(encodeURIComponent).join('/');
    const search = request.nextUrl.search;

    const headers = new Headers({
      Authorization: `Bearer ${token}`,
    });

    const contentType = request.headers.get('content-type');

    if (contentType) {
      headers.set('Content-Type', contentType);
    }

    const hasBody = !['GET', 'HEAD'].includes(request.method);

    const response = await fetch(
      `${API_BASE_URL.replace(/\/$/, '')}/${endpoint}${search}`,
      {
        method: request.method,
        headers,
        body: hasBody ? await request.arrayBuffer() : undefined,
        cache: 'no-store',
      },
    );

    const responseHeaders = new Headers();
    const responseContentType = response.headers.get('content-type');

    if (responseContentType) {
      responseHeaders.set('Content-Type', responseContentType);
    }

    const contentDisposition = response.headers.get('content-disposition');

    if (contentDisposition) {
      responseHeaders.set('Content-Disposition', contentDisposition);
    }

    responseHeaders.set('Cache-Control', 'no-store');

    const result = new NextResponse(
      [204, 205, 304].includes(response.status)
        ? null
        : await response.arrayBuffer(),
      {
        status: response.status,
        headers: responseHeaders,
      },
    );

    if (response.status === 401) {
      result.cookies.set(AUTH_COOKIE_NAME, '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        // maxAge: 0,
        maxAge: 7 * 24 * 60 * 60,
      });
    }

    return result;
  } catch {
    return NextResponse.json(
      { message: 'Unable to connect to backend service' },
      { status: 502 },
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PATCH = proxyRequest;
export const PUT = proxyRequest;
export const DELETE = proxyRequest;
