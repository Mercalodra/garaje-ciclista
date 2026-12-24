import { NextResponse } from 'next/server';
import { buildStravaAuthUrl } from '@/lib/strava';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const clientId =
    process.env.STRAVA_CLIENT_ID || searchParams.get('client_id') || '';
  const redirectUri =
    process.env.NEXT_PUBLIC_STRAVA_REDIRECT_URI ||
    searchParams.get('redirect_uri') ||
    `${new URL(request.url).origin}/api/strava/callback`;

  if (!clientId || clientId === 'tu_client_id_aqui') {
    return NextResponse.json(
      {
        configured: false,
        message:
          'Strava OAuth2 aún no está configurado en el servidor. Define STRAVA_CLIENT_ID y STRAVA_CLIENT_SECRET en .env.local o usa la guía dentro de la app.',
        expectedCallbackUrl: redirectUri,
        docs: 'https://developers.strava.com/docs/authentication/',
      },
      { status: 501 }
    );
  }

  const authUrl = buildStravaAuthUrl(clientId, redirectUri);
  return NextResponse.redirect(authUrl);
}
