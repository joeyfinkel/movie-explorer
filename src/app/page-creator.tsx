'use client';

import { MovieDetailsModal } from '@/components/movie-details';
import { Button } from '@/components/ui/button';
import { favoritesStore } from '@/lib/favorites';
import { useStore } from '@tanstack/react-store';
import { FilmIcon, HeartIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

type PageProps = {
  children: ReactNode;
  movieId: number | null;
  onModalClose: () => void;
  onFavoriteChange: (options: { isFavorite: boolean; id: number }) => void;
};

export function PageCreator({
  movieId,
  children,
  onFavoriteChange,
  onModalClose,
}: PageProps) {
  const path = usePathname();

  const favorites = useStore(favoritesStore);

  return (
    <div className='min-h-screen bg-background'>
      <main className='container mx-auto px-4 py-8'>
        <header className='border-b bg-card/50 backdrop-blur sticky top-0 z-10'>
          <div className='container mx-auto px-4 py-6'>
            <div className='flex items-center gap-3 mb-6'>
              <div className='w-10 h-10 bg-primary rounded-lg flex items-center justify-center'>
                <FilmIcon className='w-6 h-6 text-primary-foreground' />
              </div>
              <h1 className='text-2xl font-bold'>Movie Explorer</h1>
            </div>
            <div className='flex gap-x-4'>
              <Button asChild>
                <Link href='/'>
                  <FilmIcon className='w-4 h-4' />
                  Search Results
                </Link>
              </Button>
              <Button asChild>
                <Link href='/favorites'>
                  <HeartIcon className='w-4 h-4' />
                  Favorites ({favorites.length})
                </Link>
              </Button>
            </div>
          </div>
        </header>

        {children}
      </main>

      <MovieDetailsModal
        movieId={movieId}
        isFavorite={
          path === '/favorites' || favorites.some(({ id }) => id === movieId)
        }
        isOpen={movieId !== null}
        onClose={onModalClose}
        onFavoriteChange={onFavoriteChange}
      />
    </div>
  );
}
