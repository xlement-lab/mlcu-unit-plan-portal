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

// Without the trailing slash, so the site's address works with or without one.
const BASENAME = import.meta.env.BASE_URL.replace(/\/$/, '')

export default function App() {
  if (!firebaseConfigured) {
    return (
      <BrowserRouter basename={BASENAME}>
        <AuthShell subtitle="Firebase is not set up yet.">
          <p>Copy .env.example to .env, fill in your project&rsquo;s settings and restart. Steps are in README.md.</p>
        </AuthShell>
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
            <Route path="/faculty" element={<RequireRole role="faculty"><FacultyHome /></RequireRole>} />
            <Route path="/faculty/new" element={<RequireRole role="faculty"><PlanEditor key="new" /></RequireRole>} />
            <Route path="/faculty/plans/:id/edit" element={<RequireRole role="faculty"><PlanEditor /></RequireRole>} />
            <Route path="/education" element={<RequireRole role="education"><EducationHome /></RequireRole>} />
            <Route path="/education/faculty" element={<RequireRole role="education"><ByFacultyPage /></RequireRole>} />
            <Route path="/education/catalogue" element={<RequireRole role="education"><CatalogPage /></RequireRole>} />
            <Route path="/education/staff" element={<RequireRole role="education"><StaffPage /></RequireRole>} />
            <Route path="/overview" element={<RequireRole role="overview"><OverviewHome /></RequireRole>} />
            <Route path="/overview/faculty" element={<RequireRole role="overview"><ByFacultyPage /></RequireRole>} />
            <Route path="/plans/:id" element={<PlanPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  )
}
