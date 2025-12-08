'use client';

import { Loading } from '@/components/loading';
import { MovieCard } from '@/components/movie-card';
import { SearchBar } from '@/components/search-bar';
import { useDebounce } from '@/hooks/use-debounce';
import { addFavorite, removeFavorite } from '@/lib/favorites';
import type { SearchResponse } from '@/lib/types';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Film } from 'lucide-react';
import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';
import React, {
  useEffect,
  useRef,
  type ComponentPropsWithRef
} from 'react';
import { PageCreator } from './page-creator';

function onFavoriteChange(
  options: Parameters<
    ComponentPropsWithRef<typeof MovieCard>['onFavoriteChange']
  >[0]
) {
  const { id, isFavorite } = options;

  if (isFavorite) {
    addFavorite({
      addedAt: Date.now(),
      id,
      note: '',
      rating: 3,
    });
  } else {
    removeFavorite(id);
  }
}

export default function HomePage() {
  const [{ id, query }, setParams] = useQueryStates({
    query: parseAsString.withDefault(''),
    id: parseAsInteger,
  });

  const debouncedQuery = useDebounce(query);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const {
    data,
    isLoading,
    error,
    status,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: ['movies', debouncedQuery],
    queryFn: async ({ pageParam }) => {
      if (!debouncedQuery.trim()) {
        return { results: [], page: 1, total_pages: 0, total_results: 0 };
      }

      const response = await fetch(
        `/api/movies/search?query=${encodeURIComponent(
          debouncedQuery
        )}&page=${pageParam}`
      );

      if (!response.ok) {
        throw new Error('Failed to search movies');
      }

      const data = (await response.json()) as SearchResponse;

      return data;
    },
    enabled: debouncedQuery.length > 0,
    getNextPageParam: ({ results }, _allPages, lastPageParam) => {
      if (results.length === 0) {
        return undefined;
      }

      return lastPageParam + 1;
    },
    getPreviousPageParam: (_firstPage, _allPages, firstPageParam) => {
      if (firstPageParam <= 1) {
        return undefined;
      }

      return firstPageParam + 1;
    },
    initialPageParam: 1,
  });

  const noResults =
    data?.pages.some(({ total_results }) => total_results === 0) ?? false;

  const handleMovieClick = (movieId: number) => {
    setParams((params) => ({ ...params, id: movieId }));
  };

  useEffect(() => {
    if (query === '') {
      setParams((p) => ({ ...p, id: null }));
    }
  }, [query, setParams]);

  useEffect(() => {
    if (!hasNextPage || !loadMoreRef.current) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const target = entries[0];

        if (target.isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      },
      {
        threshold: 0.5,
      }
    );

    const ref = loadMoreRef.current;

    observer.observe(ref);

    return () => observer.unobserve(ref);
  }, [fetchNextPage, hasNextPage]);

  return (
    <div className='min-h-screen bg-background'>
      <PageCreator
        value='search'
        movieId={id}
        onFavoriteChange={onFavoriteChange}
        onModalClose={() => setParams((p) => ({ ...p, id: null }))}
      >
        <SearchBar
          value={query}
          onChange={(value) =>
            setParams((params) => ({ ...params, query: value }))
          }
        />
        {isLoading && <Loading />}

        {error && (
          <div className='text-center py-12'>
            <p className='text-destructive text-lg'>
              Failed to search movies. Please check your API key and try again.
            </p>
          </div>
        )}

        {query === '' && (
          <div className='text-center py-12'>
            <Film className='w-16 h-16 mx-auto mb-4 text-muted-foreground' />
            <h2 className='text-xl font-semibold mb-2'>Search for Movies</h2>
            <p className='text-muted-foreground'>
              Enter a movie title in the search bar above to get started
            </p>
          </div>
        )}

        {status === 'success' && noResults && (
          <div className='text-center py-12'>
            <p className='text-muted-foreground text-lg'>
              No movies found. Try a different search term.
            </p>
          </div>
        )}

        <div className='grid grid-cols-2 md:grid-colds-3 lg:grid-cols-4 xl:grid-cols-5 gap-4'>
          {data?.pages.map(({ results }, i) => (
            <React.Fragment key={`group-${i}`}>
              {results.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  onClick={() => handleMovieClick(movie.id)}
                  onFavoriteChange={onFavoriteChange}
                />
              ))}
            </React.Fragment>
          ))}
        </div>

        <div
          ref={loadMoreRef}
          className='h-10 flex justify-center items-center'
        >
          {isFetchingNextPage ? (
            <span>Loading more...</span>
          ) : hasNextPage ? (
            <span>Scroll for more</span>
          ) : (
            <span>No more results</span>
          )}
        </div>
      </PageCreator>
    </div>
  );
}
