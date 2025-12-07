'use client';

import { Card, CardContent } from '@/components/ui/card';
import {
  addFavorite,
  isFavorite as isMovieFavorite,
  removeFavorite,
} from '@/lib/favorites';
import type { Movie } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Star } from 'lucide-react';
import Image from 'next/image';
import { Button } from './ui/button';
import { useState } from 'react';

interface MovieCardProps {
  movie: Movie;
  onClick: () => void;
  onFavoriteChange: (options: { isFavorite: boolean; id: number }) => void;
}

export function MovieCard({
  movie,
  onClick,
  onFavoriteChange,
}: MovieCardProps) {
  const [isFavorite, setIsFavorite] = useState(isMovieFavorite(movie.id));
  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : '/abstract-movie-poster.png';
  const year = movie.release_date
    ? new Date(movie.release_date).getFullYear()
    : 'N/A';

  function toggleFavorite() {
    if (isFavorite) {
      removeFavorite(movie.id);
      setIsFavorite(false);
      onFavoriteChange({ id: movie.id, isFavorite: false });
    } else {
      addFavorite({
        addedAt: Date.now(),
        id: movie.id,
        note: '',
        rating: 3,
      });
      setIsFavorite(true);
      onFavoriteChange({ id: movie.id, isFavorite: true });
    }
  }

  return (
    <Card
      className='cursor-pointer hover:shadow-lg transition-shadow relative group overflow-hidden'
      onClick={onClick}
    >
      <CardContent className='p-0'>
        <div className='relative aspect-2/3 overflow-hidden bg-muted'>
          <Image
            src={posterUrl || '/placeholder.svg'}
            alt={movie.title}
            fill
            className='object-cover group-hover:scale-105 transition-transform duration-300'
            sizes='(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw'
          />
          <Button
            variant='ghost'
            size='icon'
            className='cursor-pointer absolute top-2 right-2 bg-black/50 hover:bg-black/70 backdrop-blur-sm transition-colors'
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite();
            }}
          >
            <Star
              className={cn(
                'w-4 h-4 text-white',
                isMovieFavorite(movie.id) && 'fill-amber-400 text-amber-400'
              )}
            />
          </Button>
        </div>
        <div className='p-4'>
          <h3 className='font-semibold text-sm line-clamp-2 mb-1'>
            {movie.title}
          </h3>
          <p className='text-xs text-muted-foreground mb-2'>{year}</p>
          <p className='text-xs text-muted-foreground line-clamp-3'>
            {movie.overview}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
