import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom'
import { TitleUpdater } from './components/TitleUpdater'
import LoginPage from '@/modules/auth/LoginPage'
import CDLoginPage from '@/modules/auth/CDLoginPage'
import LoadingPage from '@/modules/auth/LoadingPage'
import HomePage from '@/modules/home/HomePage'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './providers/AuthProvider'
import { useAuthStore } from '@/modules/auth/authStore'
import { NetworkChecker } from './components/NetworkChecker'
import { GlobalError } from './components/GlobalError'

function RootLayout() {
  return (
    <>
      <TitleUpdater />
      <Outlet />
    </>
  )
}

function RootRedirect() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const systemType = useAuthStore((s) => s.systemType)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <Navigate to={systemType === 'CD' ? '/CD' : '/home'} replace />
}

function ProtectedHomePage() {
  return (
    <AuthProvider>
      <ProtectedRoute>
        <NetworkChecker />
        <HomePage />
      </ProtectedRoute>
    </AuthProvider>
  )
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <GlobalError />,
    children: [
      {
        index: true,
        element: (
          <AuthProvider>
            <RootRedirect />
          </AuthProvider>
        ),
      },
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'CD/login',
        element: <CDLoginPage />,
      },
      {
        path: 'loading',
        element: <LoadingPage />,
      },
      {
        path: 'CD/loading',
        element: <LoadingPage />,
      },
      {
        path: 'home',
        element: <ProtectedHomePage />,
      },
      {
        path: 'home/*',
        element: <ProtectedHomePage />,
      },
      {
        path: 'CD',
        element: <ProtectedHomePage />,
      },
      {
        path: 'CD/*',
        element: <ProtectedHomePage />,
      },
      {
        path: 'unauthorized',
        element: <div>Access Denied</div>,
      },
      {
        path: '*',
        element: <ProtectedHomePage />,
      },
    ],
  },
])
