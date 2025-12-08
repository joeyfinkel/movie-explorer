'use client';

import { Loading } from '@/components/loading';
import { MovieSearch } from '@/components/search';
import { Suspense } from 'react';

export default function HomePage() {
  return (
    <Suspense fallback={<Loading />}>
      <MovieSearch />
    </Suspense>
  );
}
