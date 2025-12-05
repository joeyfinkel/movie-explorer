import type { FavoriteMovie } from './types';

const FAVORITES_KEY = 'movie-explorer-favorites';

export function getFavorites(): FavoriteMovie[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(FAVORITES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(favorites: FavoriteMovie[]): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  } catch (error) {
    console.error('Failed to save favorites:', error);
  }
}

export function addFavorite(id: number, rating = 3, note = ''): void {
  const favorites = getFavorites();
  const existing = favorites.find((value) => value.id === id);

  if (existing) {
    // Update existing favorite
    existing.rating = rating;
    existing.note = note;
  } else {
    // Add new favorite
    favorites.push({
      id,
      rating,
      note,
      addedAt: Date.now(),
    });
  }

  saveFavorites(favorites);
}

export function removeFavorite(movieId: number): void {
  const favorites = getFavorites();
  const filtered = favorites.filter((value) => value.id !== movieId);

  saveFavorites(filtered);
}

export function isFavorite(movieId: number): boolean {
  const favorites = getFavorites();

  return favorites.some((value) => value.id === movieId);
}

export function getFavorite(movieId: number): FavoriteMovie | undefined {
  const favorites = getFavorites();

  return favorites.find((value) => value.id === movieId);
}
