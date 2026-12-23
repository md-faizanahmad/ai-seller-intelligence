import { NextRequest, NextResponse } from 'next/server';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;
const AUTH_COOKIE_NAME = 'seller_access_token';

export async function POST(request: NextRequest) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: 'API URL is not configured' },
      { status: 500 },
    );
  }

  try {
    const credentials: unknown = await request.json();

    const response = await fetch(
      `${API_BASE_URL.replace(/\/$/, '')}/auth/login`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
        cache: 'no-store',
      },
    );

    const data: unknown = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, {
        status: response.status,
      });
    }

    if (
      typeof data !== 'object' ||
      data === null ||
      !('accessToken' in data) ||
      typeof data.accessToken !== 'string' ||
      !('user' in data)
    ) {
      return NextResponse.json(
        { message: 'Invalid authentication response' },
        { status: 502 },
      );
    }

    const { accessToken, user } = data;

    const result = NextResponse.json(
      { user },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    );

    result.cookies.set(AUTH_COOKIE_NAME, accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      // maxAge: 15 * 60, // 15 minutes
      maxAge: 7 * 24 * 60 * 60,
    });

    return result;
  } catch {
    return NextResponse.json(
      { message: 'Unable to connect to authentication service' },
      { status: 502 },
    );
  }
}
