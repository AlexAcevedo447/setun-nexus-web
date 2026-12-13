import { Navigate, Route, Routes, useLocation } from 'react-router'
import { SiteLayout } from '@/app/layout/SiteLayout'
import { HomePage } from '@/app/pages/HomePage'
import { localeFromPath } from '@/shared/presentation/i18n/locale'

/** "/" → español · "/en" → inglés. Misma página; el idioma sale de la ruta. */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="en" element={<HomePage />} />
      </Route>
      <Route path="*" element={<RedirectToLocaleHome />} />
    </Routes>
  )
}

/** Rutas desconocidas vuelven al inicio de su idioma. */
function RedirectToLocaleHome() {
  const locale = localeFromPath(useLocation().pathname)
  return <Navigate to={locale === 'en' ? '/en' : '/'} replace />
}
