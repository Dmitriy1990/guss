import type { ReactElement } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import './App.css';
import { LoadingScreen } from './components/LoadingScreen';
import { AuthProvider } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RoundPage from './pages/RoundPage';
import RoundsPage from './pages/RoundsPage';
import { useAuth } from './context/useAuth';

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: ReactElement }) {
  const { user, initializing } = useAuth();

  if (initializing) {
    return <LoadingScreen message="Проверяем гусятнику..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/rounds"
        element={
          <ProtectedRoute>
            <RoundsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/rounds/:id"
        element={
          <ProtectedRoute>
            <RoundPage />
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to="/rounds" replace />} />
      <Route path="*" element={<Navigate to="/rounds" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </QueryClientProvider>
    </AuthProvider>
  );
}
