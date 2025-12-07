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

export default function Favorites() {
  const ids = useStore(favoritesStore, (data) => data.map(({ id }) => id));
  const [{ id, movie }, setParams] = useQueryStates({
    movie: parseAsString.withDefault(''),
    id: parseAsInteger,
  });
  const { data, isLoading, status } = useQuery({
    queryKey: ['favorites', { ids }],
    queryFn: async () => {
      const all = await Promise.all(
        ids.map((id) =>
          fetch(`/api/movies/${id}`).then((res) => res.json() as Promise<Movie>)
        )
      );

      return all;
    },
  });
  const favorites = data ?? [];

  return (
    <PageCreator
      value='favorites'
      movieId={id}
      onModalClose={() => setParams((p) => ({ ...p, id: null }))}
      onFavoriteChange={() => {}}
    >
      {isLoading && <Loading />}
      {favorites.length === 0 && (
        <div className='text-center py-12'>
          <HeartIcon className='w-16 h-16 mx-auto mb-4 text-muted-foreground' />
          <h2 className='text-xl font-semibold mb-2'>No Favorites Yet</h2>
          <p className='text-muted-foreground'>
            Search for movies and add them to your favorites to see them here
          </p>
        </div>
      )}
      {status === 'success' && favorites.length > 0 && (
        <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4'>
          {favorites.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onClick={() => setParams((p) => ({ ...p, id: movie.id }))}
              onFavoriteChange={() => {}}
            />
          ))}
        </div>
      )}
    </PageCreator>
  );
}
