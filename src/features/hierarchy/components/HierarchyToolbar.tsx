import type { ReactNode, RefObject } from 'react';
import { Filter } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SearchInput } from '@/components/forms/SearchInput';
import { FilterToggle } from '@/components/forms/FilterToggle';

export interface HierarchyToolbarProps {
  search: string;
  onSearch: (v: string) => void;
  searchRef?: RefObject<HTMLInputElement>;
  placeholder: string;
  filters?: ReactNode;
  activeOnly: boolean;
  onToggleActive: () => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}

export function HierarchyToolbar({ search, onSearch, searchRef, placeholder, filters, activeOnly, onToggleActive, onExpandAll, onCollapseAll }: HierarchyToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <SearchInput ref={searchRef} value={search} onChange={onSearch} placeholder={placeholder} label="Search hierarchy" className="w-full sm:w-[400px]" />
      {filters}
      <FilterToggle pressed={activeOnly} onToggle={onToggleActive} icon={<Filter className="h-4 w-4" />}>
        Active only
      </FilterToggle>
      <div className="flex flex-1 justify-end gap-2">
        <Button variant="secondary" onClick={onExpandAll}>Expand all</Button>
        <Button variant="ghost" onClick={onCollapseAll}>Collapse all</Button>
      </div>
    </div>
  );
}
