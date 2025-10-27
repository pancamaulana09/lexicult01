// components/PracticeHeader.tsx
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter } from 'lucide-react';

interface PracticeHeaderProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onFilterClick: () => void;
}

export const PracticeHeader = ({ 
  searchTerm, 
  onSearchChange,
  onFilterClick
}: PracticeHeaderProps) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold">Practice</h1>
        <p className="text-muted-foreground">
          Improve your language skills with interactive exercises
        </p>
      </div>
      
      <div className="flex gap-2 w-full md:w-auto">
        <div className="relative flex-grow md:flex-grow-0">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search practice items..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 md:w-64"
          />
        </div>
        <Button variant="outline" size="icon" onClick={onFilterClick}>
          <Filter className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};