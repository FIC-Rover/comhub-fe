import type { ComponentType } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { paths } from '../constants/paths'
import { resourceSlugs, type ResourceSlug } from '../constants/resources'
import AiModelsAgentsPage from '../features/ai-models-agents/AiModelsAgentsPage'
import ApplicationsPage from '../features/applications/ApplicationsPage'
import DataPage from '../features/data/DataPage'
import InfrastructurePage from '../features/infrastructure/InfrastructurePage'
import IntegrationServicesPage from '../features/integration-services/IntegrationServicesPage'
import KnowledgePage from '../features/knowledge/KnowledgePage'
import PeopleOrganizationPage from '../features/people-organization/PeopleOrganizationPage'
import ToolsCapabilitiesPage from '../features/tools-capabilities/ToolsCapabilitiesPage'
import AppLayout from '../layouts/app/AppLayout'
import AuthLayout from '../layouts/auth/AuthLayout'
import DashboardPage from '../pages/dashboard/DashboardPage'
import LoginPage from '../pages/login/LoginPage'
import NotFoundPage from '../pages/not-found/NotFoundPage'
import ProfilePage from '../pages/profile/ProfilePage'
import RequireSession from './RequireSession'

const resourcePages = {
  'people-organization': PeopleOrganizationPage,
  applications: ApplicationsPage,
  knowledge: KnowledgePage,
  data: DataPage,
  'ai-models-agents': AiModelsAgentsPage,
  'tools-capabilities': ToolsCapabilitiesPage,
  infrastructure: InfrastructurePage,
  'integration-services': IntegrationServicesPage,
} satisfies Record<ResourceSlug, ComponentType>

export default function AppRoutes() {
  return (
    <Routes>
      <Route path={paths.home} element={<Navigate replace to={paths.dashboard} />} />
      <Route element={<AuthLayout />}>
        <Route path={paths.login} element={<LoginPage />} />
      </Route>
      <Route element={<RequireSession />}>
        <Route element={<AppLayout />}>
          <Route path={paths.dashboard} element={<DashboardPage />} />
          <Route path={paths.profile} element={<ProfilePage />} />
          <Route path={paths.resources}>
            <Route index element={<Navigate replace to={paths.dashboard} />} />
            {resourceSlugs.map((slug) => {
              const Page = resourcePages[slug]
              return <Route key={slug} path={slug} element={<Page />} />
            })}
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
