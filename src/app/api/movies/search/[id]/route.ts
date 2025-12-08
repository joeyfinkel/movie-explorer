import { TMDB_ACCESS_TOKEN, TMDB_BASE_URL } from '@/lib/tmdb';
import { NextResponse, type NextRequest } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!TMDB_ACCESS_TOKEN) {
    return NextResponse.json(
      { error: 'TMDB API key not configured' },
      { status: 500 }
    );
  }

  const { id } = await params;

  try {
    const url = `${TMDB_BASE_URL}/movie/${encodeURIComponent(id)}`;
    const response = await fetch(url, {
      cache: 'no-store',
      headers: {
        'Content-type': 'application/json',
        Authorization: `Bearer ${TMDB_ACCESS_TOKEN}`,
      },
    });

    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching movies:', error);
    return NextResponse.json(
      { error: 'Failed to fetch movie from TMDB' },
      { status: 500 }
    );
  }
}
