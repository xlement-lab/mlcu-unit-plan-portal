import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout, RequireRole } from './components/Layout'
import { OverviewHome } from './pages/OverviewHome'
import { EducationHome } from './pages/EducationHome'
import { FacultyHome } from './pages/FacultyHome'
import { PlanEditor } from './pages/PlanEditor'
import { CatalogPage } from './pages/CatalogPage'
import { ByFacultyPage } from './pages/ByFacultyPage'
import { PlanPage } from './pages/PlanPage'
import { StaffPage } from './pages/StaffPage'
import { BrowseDepartment, BrowseHome, BrowseProgram, BrowseLayout, PublishedPlan } from './pages/Browse'
import { AuthShell } from './components/AuthShell'
import { firebaseConfigured } from './firebase'
import { StoreProvider } from './store'
import type { Role } from './types'
import { isManager } from './utils'

const isOverview = (role: Role) => role === 'overview'

// Without the trailing slash, so the site's address works with or without one.
const BASENAME = import.meta.env.BASE_URL.replace(/\/$/, '')

export default function App() {
  if (!firebaseConfigured) {
    console.error('Firebase is not set up. Copy .env.example to .env and fill it in; see README.md.')
    return (
      <BrowserRouter basename={BASENAME}>
        <AuthShell subtitle="This site is not available right now.">{null}</AuthShell>
      </BrowserRouter>
    )
  }
  return (
    <StoreProvider>
      <BrowserRouter basename={BASENAME}>
        <Routes>
          <Route element={<BrowseLayout />}>
            <Route path="/" element={<BrowseHome />} />
            <Route path="/browse" element={<Navigate to="/" replace />} />
            <Route path="/browse/:dept" element={<BrowseDepartment />} />
            <Route path="/browse/:dept/:program" element={<BrowseProgram />} />
            <Route path="/view/:id" element={<PublishedPlan />} />
          </Route>
          <Route element={<Layout />}>
            {/* Writing plans is open to every staff role. */}
            <Route path="/faculty" element={<FacultyHome />} />
            <Route path="/faculty/new" element={<PlanEditor key="new" />} />
            <Route path="/faculty/plans/:id/edit" element={<PlanEditor />} />
            <Route path="/education" element={<RequireRole allow={isManager}><EducationHome /></RequireRole>} />
            <Route path="/education/faculty" element={<RequireRole allow={isManager}><ByFacultyPage /></RequireRole>} />
            <Route path="/education/catalogue" element={<RequireRole allow={isManager}><CatalogPage /></RequireRole>} />
            <Route path="/education/staff" element={<RequireRole allow={isManager}><StaffPage /></RequireRole>} />
            <Route path="/overview" element={<RequireRole allow={isOverview}><OverviewHome /></RequireRole>} />
            <Route path="/overview/faculty" element={<RequireRole allow={isOverview}><ByFacultyPage /></RequireRole>} />
            <Route path="/plans/:id" element={<PlanPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  )
}
