import { TMDB_ACCESS_TOKEN, TMDB_BASE_URL } from '@/lib/tmdb';
import { type NextRequest, NextResponse } from 'next/server';


export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!TMDB_ACCESS_TOKEN) {
    return NextResponse.json(
      { error: 'TMDB API key not configured' },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(`${TMDB_BASE_URL}/movie/${id}`, {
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
    console.error('Error fetching movie details:', error);

    return NextResponse.json(
      { error: 'Failed to fetch movie details from TMDB' },
      { status: 500 }
    );
  }
}
