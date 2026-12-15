export type PublicRouteKey = 'landing' | 'login' | 'privacy' | 'terms';
export type ProtectedRouteKey = 'dashboard' | 'projects' | 'project' | 'tutorial' | 'billing' | 'admin';
export type RouteKey = PublicRouteKey | ProtectedRouteKey;
export type AdminSubTab = 'overview' | 'users' | 'tutorials' | 'pricing' | 'mcp';

export const NAVIGATE_EVENT = 'gerakin:navigate';

export const ROUTES = {
  landing: '/',
  login: '/login',
  privacy: '/privacy',
  terms: '/terms',
  dashboard: '/auth/dashboard',
  projects: '/auth/projects',
  project: (projectId: string) => `/auth/project/${encodeURIComponent(projectId)}`,
  tutorial: '/auth/tutorial',
  billing: '/auth/billing',
  admin: '/auth/admin',
  adminUsers: '/auth/admin/users',
  adminTutorials: '/auth/admin/tutorials',
  adminPricing: '/auth/admin/pricing',
  adminMcp: '/auth/admin/mcp',
} as const;

export interface ParsedRoute {
  route: RouteKey;
  path: string;
  fullPath: string;
  isProtected: boolean;
  legacyRedirect?: string;
  projectId?: string;
  adminTab?: AdminSubTab;
  trial: boolean;
  authError?: string;
}

function splitPathAndQuery(input: string): { path: string; query: string } {
  const cleaned = input.trim().replace(/^#/, '');
  const [rawPath, queryPart = ''] = cleaned.split('?');
  const withLeadingSlash = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  const path = withLeadingSlash.replace(/\/+$/, '') || '/';
  return { path, query: queryPart };
}

export function normalizeLegacyPath(input: string): string | null {
  const raw = (input || '').trim();
  if (!raw) return null;
  const hadHashPrefix = raw.startsWith('#');
  const { path, query } = splitPathAndQuery(raw);
  const params = new URLSearchParams(query);
  const projectId = params.get('project')?.trim();

  if (path === '/app') {
    return projectId ? ROUTES.project(projectId) : ROUTES.dashboard;
  }
  if (path === '/dashboard') return ROUTES.dashboard;
  if (path === '/projects') return ROUTES.projects;
  if (path === '/admin') return ROUTES.admin;
  if (path === '/tutorial') return ROUTES.tutorial;
  if (path === '/billing') return ROUTES.billing;
  if (path === '/' && projectId) return ROUTES.project(projectId);

  if (hadHashPrefix && raw.startsWith('#/')) {
    return query ? `${path}?${query}` : path;
  }
  return null;
}

export function normalizePath(to: string): string {
  const legacy = normalizeLegacyPath(to);
  if (legacy) return legacy;
  const { path, query } = splitPathAndQuery(to || '/');
  return query ? `${path}?${query}` : path;
}

export function isProtectedPath(input: string): boolean {
  const normalized = normalizePath(input);
  const path = normalized.split('?')[0];
  return path === '/auth' || path.startsWith('/auth/');
}

export function navigate(to: string, opts?: { replace?: boolean }): void {
  const target = normalizePath(to);
  const current = `${window.location.pathname}${window.location.search}`;
  if (opts?.replace) {
    window.history.replaceState(null, '', target);
  } else if (current !== target || window.location.hash) {
    window.history.pushState(null, '', target);
  }
  window.dispatchEvent(new Event(NAVIGATE_EVENT));
}

function parseCleanPath(path: string, searchQuery: string): ParsedRoute {
  const params = new URLSearchParams(searchQuery);
  const trial = params.has('trial');
  const projectParam = params.get('project')?.trim() || undefined;
  const fullPath = searchQuery ? `${path}?${searchQuery}` : path;

  if (path === '/login') {
    return {
      route: 'login',
      path,
      fullPath,
      isProtected: false,
      trial,
      authError: params.get('auth_error') || undefined,
    };
  }
  if (path === '/privacy') return { route: 'privacy', path, fullPath, isProtected: false, trial };
  if (path === '/terms') return { route: 'terms', path, fullPath, isProtected: false, trial };

  if (path === '/auth' || path === '/auth/dashboard') {
    return { route: 'dashboard', path: '/auth/dashboard', fullPath, isProtected: true, trial };
  }
  if (path === '/auth/projects') {
    return { route: 'projects', path, fullPath, isProtected: true, trial };
  }
  if (path.startsWith('/auth/project/')) {
    const rawId = path.slice('/auth/project/'.length).split('/')[0] || '';
    const projectId = rawId ? decodeURIComponent(rawId) : undefined;
    return { route: 'project', path, fullPath, isProtected: true, projectId, trial };
  }
  if (path === '/auth/tutorial') {
    return { route: 'tutorial', path, fullPath, isProtected: true, trial };
  }
  if (path === '/auth/billing') {
    return { route: 'billing', path, fullPath, isProtected: true, trial };
  }
  if (path === '/auth/admin' || path.startsWith('/auth/admin/')) {
    const sub = path.slice('/auth/admin'.length).replace(/^\//, '');
    const adminTab: AdminSubTab =
      sub === 'users' || sub === 'tutorials' || sub === 'pricing' || sub === 'mcp' ? sub : 'overview';
    return { route: 'admin', path, fullPath, isProtected: true, adminTab, trial };
  }

  if (projectParam) {
    const target = ROUTES.project(projectParam);
    return {
      route: 'project',
      path: target,
      fullPath: target,
      isProtected: true,
      legacyRedirect: target,
      projectId: projectParam,
      trial,
    };
  }

  return { route: 'landing', path: '/', fullPath, isProtected: false, trial };
}

export function parseRoute(
  pathnameInput: string = window.location.pathname,
  searchInput: string = window.location.search,
  hashInput: string = window.location.hash
): ParsedRoute {
  // Handle legacy hash URLs like /#/login or /#/auth/dashboard
  if (hashInput && hashInput.startsWith('#/')) {
    const target = normalizeLegacyPath(hashInput) || normalizePath(hashInput);
    const { path, query } = splitPathAndQuery(target);
    const parsed = parseCleanPath(path, query);
    return {
      ...parsed,
      legacyRedirect: target,
      fullPath: target,
    };
  }

  const cleanSearch = searchInput.replace(/^\?/, '');
  const candidate = cleanSearch ? `${pathnameInput}?${cleanSearch}` : pathnameInput;
  const legacyTarget = normalizeLegacyPath(candidate);
  if (legacyTarget) {
    const { path, query } = splitPathAndQuery(legacyTarget);
    const parsed = parseCleanPath(path, query);
    return {
      ...parsed,
      legacyRedirect: legacyTarget,
      fullPath: legacyTarget,
    };
  }

  const { path } = splitPathAndQuery(pathnameInput || '/');
  return parseCleanPath(path, cleanSearch);
}

export const parseHashRoute = parseRoute;
