import React from 'react';
import { AdminWorkspace, type WorkspaceSectionKey } from '@/components/admin/AdminWorkspace';
import { navigate, parseRoute } from '@/lib/routes';
import '@/styles/dashboard.css';

function mapAdminTabToSection(): WorkspaceSectionKey {
  const tab = parseRoute().adminTab;
  if (tab === 'users') return 'users';
  if (tab === 'tutorials') return 'tutorials';
  if (tab === 'pricing') return 'pricing';
  if (tab === 'mcp') return 'mcp';
  return 'dashboard';
}

export const AdminPage: React.FC<{ onBackStudio: () => void }> = ({ onBackStudio }) => {
  return (
    <AdminWorkspace
      role="admin"
      defaultSection={mapAdminTabToSection()}
      onBackStudio={onBackStudio}
      onNavigate={(to) => {
        navigate(to);
      }}
    />
  );
};
