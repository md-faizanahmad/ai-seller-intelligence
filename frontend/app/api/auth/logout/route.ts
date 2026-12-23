import { NextResponse } from 'next/server';

const AUTH_COOKIE_NAME = 'seller_access_token';

export async function POST() {
  const response = NextResponse.json(
    { message: 'Logged out successfully' },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  );

  response.cookies.set(AUTH_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    // maxAge: 0,
    maxAge: 7 * 24 * 60 * 60,
  });

  return response;
}
