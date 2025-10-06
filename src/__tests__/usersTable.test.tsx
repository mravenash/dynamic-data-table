import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { UsersTable } from '../modules/UsersTable';

// Mock fetch
const mockUsers = [
  {
    id: 1,
    name: 'Leanne Graham',
    username: 'Bret',
    email: 'Sincere@april.biz',
    address: { street: 'Kulas Light', suite: 'Apt. 556', city: 'Gwenborough', zipcode: '92998-3874', geo: { lat: '1', lng: '2' } },
    phone: '1-770-736-8031 x56442',
    website: 'april.biz',
    company: { name: 'Cronos Group', catchPhrase: 'Multi-layered', bs: 'harness real-time' },
    city: { name: 'Gwenborough', population: 20000 }
  }
];

vi.mock('../services/users', () => ({
  fetchUsers: () => Promise.resolve(mockUsers)
}));

describe('UsersTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders table with conditional cells', async () => {
    render(<UsersTable />);
    expect(await screen.findByText('Leanne Graham')).toBeInTheDocument();
    const emailLink = screen.getByText('Sincere@april.biz') as HTMLAnchorElement;
    expect(emailLink.tagName).toBe('A');
    expect(emailLink.href).toContain('mailto:');
    expect(screen.getByText('Cronos Group')).toBeInTheDocument();
    expect(screen.getByText('🌟')).toBeInTheDocument();
    expect(screen.getByText('Visit Business Site')).toBeInTheDocument();
  const cityCell = screen.getByText('Gwenborough');
  expect(cityCell.classList.contains('city--large')).toBe(true);
  });
});
