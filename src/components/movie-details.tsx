'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  addFavorite,
  favoritesStore,
  isFavorite as isMovieFavorite,
  removeFavorite,
  updateFavorite,
} from '@/lib/favorites';
import type { MovieDetails } from '@/lib/types';
import { useQuery } from '@tanstack/react-query';
import { useStore } from '@tanstack/react-store';
import { Clock, Heart, Star } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

interface MovieDetailsModalProps {
  movieId: number | null;
  isOpen: boolean;
  isFavorite?: boolean;
  onClose: () => void;
  onFavoriteChange: (options: { isFavorite: boolean; id: number }) => void;
}

export function MovieDetailsModal({
  movieId,
  isOpen,
  isFavorite: isDefaultFavorite,
  onClose,
  onFavoriteChange,
}: MovieDetailsModalProps) {
  const favorite = useStore(favoritesStore, (prev) =>
    prev.find(({ id }) => id === movieId)
  );
  const [isFavorite, setIsFavorite] = useState(() => {
    if (isDefaultFavorite !== undefined) {
      return isDefaultFavorite;
    }

    return movieId ? isMovieFavorite(movieId) : false;
  });
  const rating = favorite?.rating ?? 3;
  const note = favorite?.note ?? '';

  const {
    data: movie,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['movie', movieId],
    queryFn: async () => {
      const response = await fetch(`/api/movies/${movieId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch movie details');
      }

      return response.json() as Promise<MovieDetails>;
    },
    enabled: !!movieId && isOpen,
  });

  const handleToggleFavorite = () => {
    if (!movie) {
      return;
    }

    if (isFavorite) {
      removeFavorite(movie.id);
      setIsFavorite(false);
    } else {
      addFavorite({
        addedAt: Date.now(),
        id: movie.id,
        note: '',
        rating: 3,
      });
      setIsFavorite(true);
    }

    onFavoriteChange({ isFavorite, id: movie.id });
  };

  const handleSaveFavorite = () => {
    if (!movie || !isFavorite) {
      return;
    }

    setIsFavorite((prev) => !prev);
    onFavoriteChange({ isFavorite, id: movie.id });
  };

  const posterUrl = movie?.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : '/abstract-movie-poster.png';

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='w-[90vw] max-h-[90vh] overflow-y-auto'>
        {isLoading && (
          <div className='flex items-center justify-center py-12'>
            <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary' />
          </div>
        )}

        {error && (
          <div className='text-center py-12'>
            <p className='text-destructive'>
              Failed to load movie details. Please try again.
            </p>
          </div>
        )}

        {movie && !isLoading && !error && (
          <>
            <DialogHeader>
              <DialogTitle className='text-2xl'>{movie.title}</DialogTitle>
            </DialogHeader>

            <div className='grid md:grid-cols-2 gap-6'>
              <div className='relative aspect-2/3 overflow-hidden rounded-lg bg-muted'>
                <Image
                  src={posterUrl || '/placeholder.svg'}
                  alt={movie.title}
                  fill
                  className='object-cover'
                  sizes='300px'
                />
              </div>

              <div className='space-y-4'>
                <div className='flex items-center gap-4 text-sm text-muted-foreground'>
                  <span>
                    {movie.release_date
                      ? new Date(movie.release_date).getFullYear()
                      : 'N/A'}
                  </span>
                  {movie.runtime && (
                    <span className='flex items-center gap-1'>
                      <Clock className='w-4 h-4' />
                      {movie.runtime} min
                    </span>
                  )}
                </div>

                {movie.genres && movie.genres.length > 0 && (
                  <div className='flex flex-wrap gap-2'>
                    {movie.genres.map((genre) => (
                      <span
                        key={genre.id}
                        className='px-3 py-1 bg-secondary rounded-full text-xs'
                      >
                        {genre.name}
                      </span>
                    ))}
                  </div>
                )}

                <p className='text-sm leading-relaxed'>{movie.overview}</p>

                <div className='space-y-4 pt-4 border-t'>
                  <div className='flex items-center justify-between'>
                    <Button
                      onClick={handleToggleFavorite}
                      variant={isFavorite ? 'default' : 'outline'}
                      className='gap-2'
                    >
                      <Heart className={isFavorite ? 'fill-current' : ''} />
                      {isFavorite
                        ? 'Remove from Favorites'
                        : 'Add to Favorites'}
                    </Button>
                  </div>

                  {isFavorite && (
                    <div className='space-y-4 p-4 bg-secondary/50 rounded-lg'>
                      <div className='space-y-2'>
                        <Label htmlFor='rating'>Your Rating</Label>
                        <div className='flex gap-1'>
                          {[1, 2, 3, 4, 5].map((value) => (
                            <button
                              key={value}
                              type='button'
                              onClick={() => {
                                updateFavorite((prev) =>
                                  prev.map((movie) =>
                                    movie.id === movieId
                                      ? { ...movie, rating: value }
                                      : movie
                                  )
                                );
                              }}
                              className='focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded'
                            >
                              <Star
                                className={`w-6 h-6 ${
                                  value <= rating
                                    ? 'fill-amber-500 text-amber-500'
                                    : 'text-muted-foreground'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className='space-y-2'>
                        <Label htmlFor='note'>Personal Note</Label>
                        <Textarea
                          id='note'
                          value={note}
                          onChange={(e) => {
                            updateFavorite((prev) =>
                              prev.map((movie) =>
                                movie.id === movieId
                                  ? { ...movie, note: e.target.value }
                                  : movie
                              )
                            );
                          }}
                          onBlur={handleSaveFavorite}
                          placeholder='Add your thoughts about this movie...'
                          className='min-h-[100px]'
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
