export interface UserApi {
  id: number;
  name: string;
  username: string;
  email: string;
  address: {
    street: string;
    suite: string;
    city: string;
    zipcode: string;
    geo: { lat: string; lng: string };
  };
  phone: string;
  website: string;
  company: {
    name: string;
    catchPhrase: string;
    bs: string;
  };
}

export interface CityData {
  name: string;
  population: number; // mocked/augmented value
}

export interface AugmentedUser extends Omit<UserApi, 'address'> {
  city: CityData;
  address: UserApi['address'];
}

// Deterministic pseudo-random generator from id for stable population values.
function populationFromId(id: number): number {
  const base = 5000 + (id * 7919) % 30000; // ensures some > 10000
  return base;
}

let _usersCache: AugmentedUser[] | null = null;

export function clearUsersCache() { _usersCache = null; }

export async function fetchUsers(signal?: AbortSignal, forceRefresh = false): Promise<AugmentedUser[]> {
  if (_usersCache && !forceRefresh) {
    // Return a shallow copy to guard against accidental external mutation
    return [..._usersCache];
  }
  const endpoint = import.meta?.env?.VITE_USERS_API || 'https://jsonplaceholder.typicode.com/users';
  let res: Response;
  try {
    res = await fetch(endpoint, { signal });
  } catch (err) {
    if ((err as any)?.name === 'AbortError') throw err;
    throw new Error('Network request failed');
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  let data: UserApi[];
  try {
    data = await res.json();
  } catch {
    throw new Error('Invalid JSON response');
  }
  _usersCache = data.map(u => ({
    ...u,
    city: {
      name: u.address.city,
      population: populationFromId(u.id)
    }
  }));
  return [..._usersCache];
}
