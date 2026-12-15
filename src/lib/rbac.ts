export type AppRole = 'admin' | 'member';

export type Permission =
  | 'dashboard:view'
  | 'projects:manage'
  | 'studio:use'
  | 'tutorial:view'
  | 'billing:view'
  | 'admin:analytics'
  | 'admin:users:manage'
  | 'admin:tutorials:manage'
  | 'admin:pricing:manage';

const MEMBER_PERMISSIONS: readonly Permission[] = [
  'dashboard:view',
  'projects:manage',
  'studio:use',
  'tutorial:view',
  'billing:view',
];

const ADMIN_PERMISSIONS: readonly Permission[] = [
  ...MEMBER_PERMISSIONS,
  'admin:analytics',
  'admin:users:manage',
  'admin:tutorials:manage',
  'admin:pricing:manage',
];

export const ROLE_PERMISSIONS: Record<AppRole, readonly Permission[]> = {
  member: MEMBER_PERMISSIONS,
  admin: ADMIN_PERMISSIONS,
};

export function normalizeRole(role: string | null | undefined): AppRole {
  return role === 'admin' ? 'admin' : 'member';
}

export function hasPermission(role: string | null | undefined, perm: Permission): boolean {
  const normalized = normalizeRole(role);
  return ROLE_PERMISSIONS[normalized].includes(perm);
}

export function canAccessPath(role: string | null | undefined, pathOrHash: string): boolean {
  const clean = pathOrHash.replace(/^#/, '').split('?')[0].replace(/\/+$/, '') || '/';

  if (clean === '/auth/admin/users') return hasPermission(role, 'admin:users:manage');
  if (clean === '/auth/admin/tutorials') return hasPermission(role, 'admin:tutorials:manage');
  if (clean === '/auth/admin/pricing') return hasPermission(role, 'admin:pricing:manage');
  if (clean === '/auth/admin' || clean.startsWith('/auth/admin/') || clean === '/admin') {
    return hasPermission(role, 'admin:analytics');
  }
  if (clean === '/auth/dashboard' || clean === '/dashboard' || clean === '/app') {
    return hasPermission(role, 'dashboard:view');
  }
  if (clean === '/auth/projects') return hasPermission(role, 'projects:manage');
  if (clean.startsWith('/auth/project/')) return hasPermission(role, 'studio:use');
  if (clean === '/auth/tutorial' || clean === '/tutorial') return hasPermission(role, 'tutorial:view');
  if (clean === '/auth/billing' || clean === '/billing') return hasPermission(role, 'billing:view');

  return true;
}

export interface SidebarMenuItem {
  id: string;
  label: string;
  path: string;
  permission: Permission;
  section: 'main' | 'admin';
}

const ALL_SIDEBAR_ITEMS: readonly SidebarMenuItem[] = [
  { id: 'dashboard', label: 'Dashboard', path: '/auth/dashboard', permission: 'dashboard:view', section: 'main' },
  { id: 'projects', label: 'Proyek Saya', path: '/auth/projects', permission: 'projects:manage', section: 'main' },
  { id: 'tutorial', label: 'Panduan', path: '/auth/tutorial', permission: 'tutorial:view', section: 'main' },
  { id: 'billing', label: 'Paket & Kredit', path: '/auth/billing', permission: 'billing:view', section: 'main' },
  { id: 'admin-overview', label: 'Analitik Admin', path: '/auth/admin', permission: 'admin:analytics', section: 'admin' },
  { id: 'admin-users', label: 'Pengguna', path: '/auth/admin/users', permission: 'admin:users:manage', section: 'admin' },
  { id: 'admin-tutorials', label: 'Tutorial', path: '/auth/admin/tutorials', permission: 'admin:tutorials:manage', section: 'admin' },
  { id: 'admin-pricing', label: 'Harga & Paket', path: '/auth/admin/pricing', permission: 'admin:pricing:manage', section: 'admin' },
];

export function getSidebarMenuForRole(role: string | null | undefined): SidebarMenuItem[] {
  return ALL_SIDEBAR_ITEMS.filter((item) => hasPermission(role, item.permission));
}
