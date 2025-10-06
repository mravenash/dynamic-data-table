import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AugmentedUser, fetchUsers, clearUsersCache } from '../services/users';
import { COLUMNS, COMPANY_C_REGEX, BIZ_REGEX, SORT_ACCESSOR, ariaSortAttr, SORT_ICONS, SortKey, SortState, ColumnDef } from '../lib/table-config';

interface State {
  status: 'idle' | 'loading' | 'error' | 'success';
  data: AugmentedUser[];
  error?: string;
}

// (Definitions moved to tableConfig.tsx to reduce file size & improve readability)

// Memoized row component so parent re-renders don't cascade (future-proof if table becomes interactive)
const UserRow = React.memo(({ user }: { user: AugmentedUser }) => {
  const companyStartsWithC = COMPANY_C_REGEX.test(user.company.name);
  const websiteHasBiz = BIZ_REGEX.test(user.website);
  const cityIsLarge = user.city.population > 10000;
  return (
    <tr>
      <td>{user.name}</td>
      <td>
        <a href={`mailto:${user.email}`}>{user.email}</a>
      </td>
      <td>
        {user.company.name}{' '}
        {companyStartsWithC && (
          <span aria-label="Company starts with C" title="Company starts with C" className="company-icon">🌟</span>
        )}
      </td>
      <td>
        <span
          className={cityIsLarge ? 'city--large' : undefined}
          title={`Population: ${user.city.population.toLocaleString()}`}
        >
          {user.city.name}
        </span>
      </td>
      <td>
        <a href={`http://${user.website}`} target="_blank" rel="noopener noreferrer">
          {websiteHasBiz ? 'Visit Business Site' : user.website}
        </a>
      </td>
    </tr>
  );
});
UserRow.displayName = 'UserRow';

// (Sorting helpers moved to tableConfig.tsx)

export const UsersTable: React.FC = () => {
  const [state, setState] = useState<State>({ status: 'idle', data: [] });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [elevated, setElevated] = useState(false);
  const [sort, setSort] = useState<SortState | null>(null);
  const [colWidths, setColWidths] = useState<Record<SortKey, number | undefined>>(
    COLUMNS.reduce<Record<SortKey, number | undefined>>((acc: Record<SortKey, number | undefined>, c: ColumnDef) => {
      acc[c.key] = undefined; return acc; }, {} as Record<SortKey, number | undefined>)
  );
  const [resizeGuideX, setResizeGuideX] = useState<number | null>(null);

  const requestSort = (key: SortKey) => {
  setSort((cur: SortState | null) => {
      if (!cur || cur.key !== key) return { key, dir: 'asc' };
      if (cur.dir === 'asc') return { key, dir: 'desc' };
      return null; // third click clears sort
    });
  };

  const sortedData = React.useMemo(() => {
    if (!sort) return state.data;
    const multiplier = sort.dir === 'asc' ? 1 : -1;
    return [...state.data].sort((a, b) => {
      const av = SORT_ACCESSOR[sort.key](a).toLowerCase();
      const bv = SORT_ACCESSOR[sort.key](b).toLowerCase();
      if (av < bv) return -1 * multiplier;
      if (av > bv) return 1 * multiplier;
      return 0;
    });
  }, [state.data, sort]);

  // Column resizing
  const startResize = useCallback((key: SortKey, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const th = (e.target as HTMLElement).closest('th');
    if (!th) return;
    const startWidth = th.getBoundingClientRect().width;
    const containerRect = containerRef.current?.getBoundingClientRect();
    const onMove = (mv: MouseEvent) => {
      const delta = mv.clientX - startX;
      setColWidths(w => ({ ...w, [key]: Math.max(60, Math.round(startWidth + delta)) }));
      if (containerRect) {
        setResizeGuideX(mv.clientX - containerRect.left + (containerRef.current?.scrollLeft || 0));
      }
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      setResizeGuideX(null);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp, { once: true });
  }, []);

  // Inject dynamic stylesheet for column widths & resize guide position (avoid inline style attributes)
  useEffect(() => {
    const id = 'dt-dynamic-col-widths';
    let tag = document.getElementById(id) as HTMLStyleElement | null;
    if (!tag) {
      tag = document.createElement('style');
      tag.id = id;
      document.head.appendChild(tag);
    }
    const widthRules = Object.entries(colWidths)
      .filter(([, w]) => typeof w === 'number')
      .map(([k, w]) => `.dt-enhanced-table th[data-col-key="${k}"]{width:${w}px}`)
      .join('\n');
    const guideRule = resizeGuideX !== null ? `.dt-enhanced.guide-active .col-resize-guide{left:${resizeGuideX}px}` : '.dt-enhanced .col-resize-guide{left:-9999px}';
    tag.textContent = widthRules + '\n' + guideRule;
  }, [colWidths, resizeGuideX]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setState(prev => ({ ...prev, status: 'loading', error: undefined }));
    fetchUsers(controller.signal)
      .then((users: AugmentedUser[]) => {
        if (!active) return;
        setState({ status: 'success', data: users });
      })
  .catch((err: unknown) => {
        if (!active) return;
        // Ignore silent aborts
        if ((err as any)?.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Failed to load users';
        setState({ status: 'error', data: [], error: message });
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handle = () => setElevated(el.scrollTop > 0);
    el.addEventListener('scroll', handle, { passive: true });
    handle();
    return () => el.removeEventListener('scroll', handle);
  }, []);

  const renderState = () => {
    if (state.status === 'loading') return <div role="status" className="loading">Loading data...</div>;
    if (state.status === 'error') return (
      <div role="alert" className="error-message">
        <p className="error-text">{state.error}</p>
        <button type="button" className="btn" onClick={() => { clearUsersCache(); setState({ status: 'idle', data: [] }); }}>Retry</button>
      </div>
    );
    if (!state.data.length) return <div>No users found.</div>;
    return null;
  };

  const blocking = renderState();
  if (blocking) return blocking;

  const onHeaderKey = (col: ColumnDef, e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); requestSort(col.key); }
  };
  const onHeaderClick = (col: ColumnDef) => requestSort(col.key);
  const onHandleMouseDown = (col: ColumnDef, e: React.MouseEvent) => startResize(col.key, e);

  return (
    <div ref={containerRef} className={`table-container dt-enhanced${elevated ? ' is-scrolled' : ''}${resizeGuideX !== null ? ' guide-active' : ''}`}>
      <table className="data-table dt-enhanced-table" aria-describedby="users-table-caption">
        <caption id="users-table-caption" className="table-caption">
          User directory fetched from public API
        </caption>
        <thead>
          <tr>
            {COLUMNS.map((col: ColumnDef) => {
              const isSorted = sort && sort.key === col.key;
        const icon = !sort || sort.key !== col.key ? SORT_ICONS.unsorted : (sort.dir === 'asc' ? SORT_ICONS.asc : SORT_ICONS.desc);
        return (
                <th
                  key={col.key}
                  data-col-key={col.key}
                  aria-sort={ariaSortAttr(sort, col.key)}
                  onClick={() => onHeaderClick(col)}
                  onKeyDown={e => onHeaderKey(col, e)}
                  tabIndex={0}
                  className={`sortable${isSorted ? ` is-sorted ${sort!.dir}` : ''}`}
                  aria-label={`${col.label}${isSorted ? ` sorted ${sort!.dir === 'asc' ? 'ascending' : 'descending'}` : ''}`}
                >
          <span className="header-label">{col.label} <span className="sort-indicator" aria-hidden="true">{icon}</span></span>
                  <span className="resize-handle" role="separator" aria-orientation="vertical" aria-label={`Resize ${col.label} column`} onMouseDown={e => onHandleMouseDown(col, e)} />
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sortedData.map(user => (
            <UserRow key={user.id} user={user} />
          ))}
        </tbody>
      </table>
      <div className="col-resize-guide" />
    </div>
  );
};
