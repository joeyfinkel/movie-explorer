'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import type { MovieDetails } from '@/lib/types';
import { Star, Heart, Clock } from 'lucide-react';
import Image from 'next/image';
import { addFavorite, removeFavorite, getFavorite } from '@/lib/favorites';

interface MovieDetailsModalProps {
  movieId: number | null;
  isOpen: boolean;
  onClose: () => void;
  onFavoriteChange: () => void;
}

export function MovieDetailsModal({
  movieId,
  isOpen,
  onClose,
  onFavoriteChange,
}: MovieDetailsModalProps) {
  const [rating, setRating] = useState(3);
  const [note, setNote] = useState('');
  const [favorite, setFavorite] = useState(false);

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

    if (favorite) {
      removeFavorite(movie.id);
      setFavorite(false);
      setRating(3);
      setNote('');
    } else {
      addFavorite(movie.id, rating, note);
      setFavorite(true);
    }
    
    onFavoriteChange();
  };

  const handleSaveFavorite = () => {
    if (!movie || !favorite) {
      return;
    }

    addFavorite(movie.id, rating, note);
    onFavoriteChange();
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
                      variant={favorite ? 'default' : 'outline'}
                      className='gap-2'
                    >
                      <Heart className={favorite ? 'fill-current' : ''} />
                      {favorite ? 'Remove from Favorites' : 'Add to Favorites'}
                    </Button>
                  </div>

                  {favorite && (
                    <div className='space-y-4 p-4 bg-secondary/50 rounded-lg'>
                      <div className='space-y-2'>
                        <Label htmlFor='rating'>Your Rating</Label>
                        <div className='flex gap-1'>
                          {[1, 2, 3, 4, 5].map((value) => (
                            <button
                              key={value}
                              type='button'
                              onClick={() => {
                                setRating(value);
                                handleSaveFavorite();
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
                          onChange={(e) => setNote(e.target.value)}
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
