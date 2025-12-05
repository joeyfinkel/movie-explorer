'use client';
import { Search } from 'lucide-react';
import { Input } from './ui/input';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  isSearching?: boolean;
}

export function SearchBar({
  value,
  onChange,
  isSearching = false,
}: SearchBarProps) {
  return (
    <div className='relative flex-1'>
      <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground' />
      <Input
        type='text'
        placeholder='Search for movies...'
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className='pl-10'
        disabled={isSearching}
      />
    </div>
  );
}
