import { createBrowserRouter } from 'react-router-dom'
import LoginPage from '@/modules/auth/LoginPage'
import LoadingPage from '@/modules/auth/LoadingPage'
import HomePage from '@/modules/home/HomePage'
import UserPage from '@/modules/user/UserPage'
import PermissionPage from '@/modules/permission/PermissionPage'
import ProgramPage from '@/modules/program/ProgramPage'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './providers/AuthProvider'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/loading',
    element: <LoadingPage />,
  },
  {
    path: '/',
    element: (
      <AuthProvider>
        <ProtectedRoute>
          <HomePage />
        </ProtectedRoute>
      </AuthProvider>
    ),
    children: [
      {
        path: 'hethong/nguoidung',
        element: <UserPage />,
      },
      {
        path: 'hethong/chuongtrinh',
        element: <ProgramPage />,
      },
      {
        path: 'hethong/phanquyen',
        element: <PermissionPage />,
      },
      {
        path: 'nhansu/binhbau',
        element: <div>Bình bầu Page</div>,
      },
      {
        path: 'nhansu/binhbau/dsbbnam',
        element: <div>Danh sách bình bầu năm Page</div>,
      },
    ],
  },
  {
    path: '/unauthorized',
    element: <div>Access Denied</div>,
  },
])