'use client';

import { Loading } from '@/components/loading';
import { MovieCard } from '@/components/movie-card';
import { favoritesStore } from '@/lib/favorites';
import type { Movie } from '@/lib/types';
import { useQuery } from '@tanstack/react-query';
import { useStore } from '@tanstack/react-store';
import { HeartIcon } from 'lucide-react';
import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';
import { PageCreator } from '../page-creator';
import { Suspense } from 'react';
import { FavoriteMovies } from '@/components/favorite-movies';

export default function Favorites() {
  return (
    <Suspense fallback={<Loading />}>
      <FavoriteMovies />
    </Suspense>
  );
}
