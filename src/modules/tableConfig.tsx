import React from 'react';
import { AugmentedUser } from '../services/users';

// Sort types
export type SortKey = 'name' | 'email' | 'company' | 'city' | 'website';
export interface SortState { key: SortKey; dir: 'asc' | 'desc'; }
export interface ColumnDef { key: SortKey; label: string; }

// Column configuration
export const COLUMNS: ColumnDef[] = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'company', label: 'Company' },
  { key: 'city', label: 'City' },
  { key: 'website', label: 'Website' }
];

// Shared regex
export const COMPANY_C_REGEX = /^c/i;
export const BIZ_REGEX = /biz/i;

// Sorting accessor map
export const SORT_ACCESSOR: Record<SortKey, (u: AugmentedUser) => string> = {
  name: u => u.name,
  email: u => u.email,
  company: u => u.company.name,
  city: u => u.city.name,
  website: u => u.website
};

export function sortIndicatorEl(sort: SortState | null, key: SortKey): JSX.Element {
  if (!sort || sort.key !== key) {
    return <span className="sort-indicator" aria-hidden="true">⇅</span>;
  }
  return <span className="sort-indicator" aria-hidden="true">{sort.dir === 'asc' ? '▲' : '▼'}</span>;
}

export function ariaSortAttr(sort: SortState | null, key: SortKey): React.AriaAttributes['aria-sort'] {
  if (!sort || sort.key !== key) return 'none';
  return sort.dir === 'asc' ? 'ascending' : 'descending';
}