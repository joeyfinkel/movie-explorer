'use client';

import { MovieCard } from '@/components/movie-card';
import { MovieDetailsModal } from '@/components/movie-details';
import { SearchBar } from '@/components/search-bar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDebounce } from '@/hooks/use-debounce';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import {
  addFavorite,
  FAVORITES_KEY,
  getFavorites,
  isFavorite,
} from '@/lib/favorites';
import type { Movie } from '@/lib/types';
import { useQuery } from '@tanstack/react-query';
import { Film, Heart } from 'lucide-react';
import {
  parseAsInteger,
  parseAsString,
  useQueryState,
  useQueryStates,
} from 'nuqs';
import { useEffect, useState, type ComponentPropsWithRef } from 'react';

export default function HomePage() {
  const [{ id, movie }, setParams] = useQueryStates({
    movie: parseAsString.withDefault(''),
    id: parseAsInteger,
  });
  const [favorites, setFavorites] = useLocalStorage(
    FAVORITES_KEY,
    getFavorites()
  );
  const [refreshKey, setRefreshKey] = useState(0);

  const debouncedQuery = useDebounce(movie);

  const { data, isLoading, error } = useQuery({
    queryKey: ['movies', debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery.trim()) {
        return { results: [] };
      }

      const response = await fetch(
        `/api/movies/search?query=${encodeURIComponent(debouncedQuery)}`
      );

      if (!response.ok) {
        throw new Error('Failed to search movies');
      }

      return response.json();
    },
    enabled: debouncedQuery.length > 0,
  });

  const handleMovieClick = (movieId: number) => {
    setParams((params) => ({ ...params, id: movieId }));
  };

  const handleFavoriteChange = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const movies = (data?.results || []) as Array<Movie>;
  const hasSearched = debouncedQuery.length > 0;

  useEffect(() => {
    if (movie === '') {
      setParams((p) => ({ ...p, id: null }));
    }
  }, [movie, setParams]);

  function onFavoriteChange(
    options: Parameters<
      ComponentPropsWithRef<typeof MovieCard>['onFavoriteChange']
    >[0]
  ) {
    const { id, isFavorite } = options;
    
    setFavorites((prev) => {
      if (isFavorite) {
        return [
          ...prev,
          {
            addedAt: Date.now(),
            id,
            note: '',
            rating: 3,
          },
        ];
      }

      return prev.filter((value) => value.id !== id);
    });
  }

  return (
    <div className='min-h-screen bg-background'>
      <header className='border-b bg-card/50 backdrop-blur sticky top-0 z-10'>
        <div className='container mx-auto px-4 py-6'>
          <div className='flex items-center gap-3 mb-6'>
            <div className='w-10 h-10 bg-primary rounded-lg flex items-center justify-center'>
              <Film className='w-6 h-6 text-primary-foreground' />
            </div>
            <h1 className='text-2xl font-bold'>Movie Explorer</h1>
          </div>
          <SearchBar
            value={movie}
            onChange={(value) =>
              setParams((params) => ({ ...params, movie: value }))
            }
          />
        </div>
      </header>

      <main className='container mx-auto px-4 py-8'>
        <Tabs defaultValue='search' className='w-full'>
          <TabsList className='mb-6'>
            <TabsTrigger value='search' className='gap-2'>
              <Film className='w-4 h-4' />
              Search Results
            </TabsTrigger>
            <TabsTrigger value='favorites' className='gap-2'>
              <Heart className='w-4 h-4' />
              Favorites ({favorites.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value='search'>
            {isLoading && (
              <div className='flex items-center justify-center py-12'>
                <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-primary' />
              </div>
            )}

            {error && (
              <div className='text-center py-12'>
                <p className='text-destructive text-lg'>
                  Failed to search movies. Please check your API key and try
                  again.
                </p>
              </div>
            )}

            {!isLoading && !error && movies.length === 0 && !hasSearched && (
              <div className='text-center py-12'>
                <Film className='w-16 h-16 mx-auto mb-4 text-muted-foreground' />
                <h2 className='text-xl font-semibold mb-2'>
                  Search for Movies
                </h2>
                <p className='text-muted-foreground'>
                  Enter a movie title in the search bar above to get started
                </p>
              </div>
            )}

            {!isLoading && !error && movies.length === 0 && hasSearched && (
              <div className='text-center py-12'>
                <p className='text-muted-foreground text-lg'>
                  No movies found. Try a different search term.
                </p>
              </div>
            )}

            {!isLoading && !error && movies.length > 0 && (
              <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4'>
                {movies.map((movie: Movie) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    onClick={() => handleMovieClick(movie.id)}
                    onFavoriteChange={onFavoriteChange}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value='favorites'>
            {favorites.length === 0 ? (
              <div className='text-center py-12'>
                <Heart className='w-16 h-16 mx-auto mb-4 text-muted-foreground' />
                <h2 className='text-xl font-semibold mb-2'>No Favorites Yet</h2>
                <p className='text-muted-foreground'>
                  Search for movies and add them to your favorites to see them
                  here
                </p>
              </div>
            ) : (
              <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4'>
                {favorites.map(({ id }) => {
                  const movie = movies.find((movie) => movie.id === id);

                  return (
                    movie && (
                      <MovieCard
                        key={id}
                        movie={movie}
                        onClick={() => handleMovieClick(id)}
                        onFavoriteChange={onFavoriteChange}
                      />
                    )
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <MovieDetailsModal
        movieId={id}
        isOpen={id !== null}
        onClose={() => setParams((p) => ({ ...p, id: null }))}
        onFavoriteChange={handleFavoriteChange}
      />
    </div>
  );
}
