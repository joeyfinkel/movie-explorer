import { Store } from '@tanstack/react-store';
import type { FavoriteMovie } from './types';

export const FAVORITES_KEY = 'movie-explorer-favorites';
export const favoritesStore = new Store(getFavorites());

export function getFavorites(): FavoriteMovie[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(FAVORITES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoritesStore.state));
  } catch (error) {
    console.error('Failed to save favorites:', error);
  }
}

export function addFavorite(movie: FavoriteMovie) {
  favoritesStore.setState((prev) => {
    const isSameMovie = prev.some(({ id }) => id === movie.id);

    if (!isSameMovie) {
      return [...prev, movie];
    }

    return prev;
  });

  saveFavorites();
}

export function removeFavorite(id: number) {
  favoritesStore.setState((prev) => prev.filter((value) => value.id !== id));

  saveFavorites();
}

export function updateFavorite(
  updater: FavoriteMovie[] | ((prev: FavoriteMovie[]) => FavoriteMovie[])
) {
  favoritesStore.setState((prev) => {
    const next =
      typeof updater === 'function'
        ? (updater as (prev: FavoriteMovie[]) => FavoriteMovie[])(prev)
        : updater;

    // Deduplicate by `id` — the later one wins
    const deduped = Array.from(
      new Map(next.map((movie) => [movie.id, movie])).values()
    );

    return deduped;
  });

  saveFavorites();
}

export function isFavorite(id: number): boolean {
  return favoritesStore.state.some((value) => value.id === id);
}
