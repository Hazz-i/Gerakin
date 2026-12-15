import React from 'react';
import type { AdminSubTab, RouteKey } from '@/lib/routes';
import { AdminPricingSkeleton, AdminUsersTableSkeleton } from './AdminSkeleton';
import { DashboardPageSkeleton } from './DashboardSkeleton';
import { ProjectsPageSkeleton } from './ProjectsSkeleton';
import {
  LandingPageSkeleton,
  LegalPageSkeleton,
  TutorialPageSkeleton,
  TutorialRouteSkeleton,
} from './PublicPagesSkeleton';
import { WorkspaceShellSkeleton } from './SkeletonBase';
import { StudioShellSkeleton } from './StudioSkeleton';

export const RouteLoadingSkeleton: React.FC<{
  route: RouteKey;
  adminTab?: AdminSubTab;
}> = ({ route, adminTab }) => {
  if (route === 'project') return <StudioShellSkeleton step={1} />;
  if (route === 'projects') return <ProjectsPageSkeleton />;
  if (route === 'dashboard') return <DashboardPageSkeleton />;
  if (route === 'tutorial') return <TutorialRouteSkeleton />;
  if (route === 'privacy' || route === 'terms') return <LegalPageSkeleton />;
  if (route === 'landing') return <LandingPageSkeleton />;
  if (route === 'admin') {
    if (adminTab === 'users') return <AdminUsersTableSkeleton />;
    if (adminTab === 'pricing') return <AdminPricingSkeleton />;
    if (adminTab === 'tutorials') {
      return (
        <WorkspaceShellSkeleton label="Memuat panduan">
          <TutorialPageSkeleton />
        </WorkspaceShellSkeleton>
      );
    }
    return <DashboardPageSkeleton />;
  }
  return <DashboardPageSkeleton />;
};
