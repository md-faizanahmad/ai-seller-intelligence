import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;
const AUTH_COOKIE_NAME = 'seller_access_token';

export async function GET() {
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
    const response = await fetch(
      `${API_BASE_URL.replace(/\/$/, '')}/auth/profile`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      },
    );

    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      const result = NextResponse.json(
        data ?? { message: 'Unable to retrieve profile' },
        { status: response.status },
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
    }

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return NextResponse.json(
      { message: 'Unable to connect to authentication service' },
      { status: 502 },
    );
  }
}
