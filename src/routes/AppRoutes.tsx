import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { authCallbackPath, loginPath } from '@/constants/auth'
import { navigation } from '@/constants/navigation'
import { AuthLayout } from '@/layouts/auth/AuthLayout'
import { MainLayout } from '@/layouts/main/MainLayout'
import { AgentEcosystemPage } from '@/pages/AgentEcosystemPage'
import { AiResourcesPage } from '@/pages/AiResourcesPage'
import { ApplicationsPage } from '@/pages/ApplicationsPage'
import { DataPage } from '@/pages/DataPage'
import { InfrastructurePage } from '@/pages/InfrastructurePage'
import { IntegrationServicesPage } from '@/pages/IntegrationServicesPage'
import { OrganizationPage } from '@/pages/OrganizationPage'
import { AuthCallbackPage } from '@/pages/login/AuthCallbackPage'
import { LoginPage } from '@/pages/login/LoginPage'
import { NotFoundPage } from '@/pages/not-found/NotFoundPage'

const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then(module => ({ default: module.DashboardPage })),
)

const KnowledgePage = lazy(() =>
  import('@/pages/KnowledgePage').then(module => ({ default: module.KnowledgePage })),
)

const AgentWorkspacePage = lazy(() =>
  import('@/pages/AgentWorkspacePage').then(module => ({ default: module.AgentWorkspacePage })),
)

export function AppRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to={navigation.dashboard.path} replace />} />
      <Route element={<MainLayout />}>
        <Route path={navigation.dashboard.path} element={
          <Suspense fallback={<p role="status">Loading dashboard…</p>}><DashboardPage /></Suspense>
        } />
        <Route path={navigation.organization.path} element={<OrganizationPage />} />
        <Route path={navigation.applications.path} element={<ApplicationsPage />} />
        <Route path={navigation.data.path} element={<DataPage />} />
        <Route path={`${navigation.knowledge.path}/:workspaceId?`} element={
          <Suspense fallback={<p role="status">Loading Knowledge…</p>}><KnowledgePage /></Suspense>
        } />
        <Route path={navigation.agentWorkspace.path} element={
          <Suspense fallback={<p role="status">Loading Agent Workspace…</p>}><AgentWorkspacePage /></Suspense>
        } />
        <Route path={navigation.aiResources.path} element={<AiResourcesPage />} />
        <Route path={navigation.agentEcosystem.path} element={<AgentEcosystemPage />} />
        <Route path={navigation.infrastructure.path} element={<InfrastructurePage />} />
        <Route path={navigation.integrationServices.path} element={<IntegrationServicesPage />} />
      </Route>
      <Route element={<AuthLayout />}>
        <Route path={loginPath} element={<LoginPage />} />
        <Route path={authCallbackPath} element={<AuthCallbackPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
