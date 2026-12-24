import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const error = searchParams.get('error');

  if (error) {
    return NextResponse.redirect(
      new URL(`/?strava_error=${encodeURIComponent(error)}`, request.url)
    );
  }

  if (!code) {
    return NextResponse.json(
      { ok: false, message: 'Falta el parámetro "code" devuelto por Strava.' },
      { status: 400 }
    );
  }

  const clientId = process.env.STRAVA_CLIENT_ID;
  const clientSecret = process.env.STRAVA_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Variables STRAVA_CLIENT_ID o STRAVA_CLIENT_SECRET faltantes en .env.local. Configúralas para intercambiar el token de acceso.',
        receivedCode: true,
      },
      { status: 501 }
    );
  }

  try {
    const tokenRes = await fetch('https://www.strava.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      const detail = await tokenRes.text();
      return NextResponse.json(
        { ok: false, message: 'Error intercambiando token con Strava.', detail },
        { status: 502 }
      );
    }

    const tokenData = await tokenRes.json();
    const athleteName = [
      tokenData?.athlete?.firstname,
      tokenData?.athlete?.lastname,
    ]
      .filter(Boolean)
      .join(' ');

    // Nota de producción: guarda access_token/refresh_token en cookies HttpOnly cifradas o base de datos.
    return NextResponse.redirect(
      new URL(
        `/?strava_connected=1&athlete=${encodeURIComponent(athleteName || 'Ciclista')}`,
        request.url
      )
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Excepción al conectar con Strava.',
        error: err instanceof Error ? err.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
