import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ROUTES } from './config/constants';
import { PublicPortfolioPage } from './features/portfolio/PublicPortfolioPage';

const AdminWorkspace = lazy(() =>
  import('./features/admin/AdminWorkspace').then((mod) => ({ default: mod.AdminWorkspace })),
);

function AdminLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas font-mono text-sm text-ink-secondary">
      Loading Admin Workspace...
    </div>
  );
}

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path={ROUTES.HOME} element={<PublicPortfolioPage />} />
        <Route
          path={ROUTES.ADMIN}
          element={
            <Suspense fallback={<AdminLoadingFallback />}>
              <AdminWorkspace />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
