import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout, RequireRole } from './components/Layout'
import { AcademicHome } from './pages/AcademicHome'
import { EducationHome } from './pages/EducationHome'
import { FacultyHome } from './pages/FacultyHome'
import { Login } from './pages/Login'
import { PlanEditor } from './pages/PlanEditor'
import { CatalogPage } from './pages/CatalogPage'
import { ByFacultyPage } from './pages/ByFacultyPage'
import { PlanPage } from './pages/PlanPage'
import { BrowseDepartment, BrowseHome, BrowseProgram, PublicLayout, PublicPlan } from './pages/PublicBrowse'
import { StoreProvider } from './store'

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route element={<PublicLayout />}>
            <Route path="/browse" element={<BrowseHome />} />
            <Route path="/browse/:dept" element={<BrowseDepartment />} />
            <Route path="/browse/:dept/:program" element={<BrowseProgram />} />
            <Route path="/view/:id" element={<PublicPlan />} />
          </Route>
          <Route element={<Layout />}>
            <Route path="/faculty" element={<RequireRole role="faculty"><FacultyHome /></RequireRole>} />
            <Route path="/faculty/new" element={<RequireRole role="faculty"><PlanEditor key="new" /></RequireRole>} />
            <Route path="/faculty/plans/:id/edit" element={<RequireRole role="faculty"><PlanEditor /></RequireRole>} />
            <Route path="/education" element={<RequireRole role="education"><EducationHome /></RequireRole>} />
            <Route path="/education/faculty" element={<RequireRole role="education"><ByFacultyPage /></RequireRole>} />
            <Route path="/education/catalogue" element={<RequireRole role="education"><CatalogPage /></RequireRole>} />
            <Route path="/academic" element={<RequireRole role="academic"><AcademicHome /></RequireRole>} />
            <Route path="/academic/faculty" element={<RequireRole role="academic"><ByFacultyPage /></RequireRole>} />
            <Route path="/plans/:id" element={<PlanPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  )
}
