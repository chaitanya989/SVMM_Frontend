import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import Dashboard from '@/pages/Dashboard'
import Users from '@/pages/Users'
import Donations from '@/pages/Donations'
import Expenses from '@/pages/Expenses'
import Categories from '@/pages/Categories'
import SubCategories from '@/pages/SubCategories'
import Roles from '@/pages/Roles'
import Permissions from '@/pages/Permissions'
import ProtectedRoute from './ProtectedRoute'
import MainLayout from '@/components/MainLayout'

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes with Layout */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <MainLayout>
              <Dashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/users" element={
          <ProtectedRoute>
            <MainLayout>
              <Users />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/donations" element={
          <ProtectedRoute>
            <MainLayout>
              <Donations />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/expenses" element={
          <ProtectedRoute>
            <MainLayout>
              <Expenses />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/categories" element={
          <ProtectedRoute>
            <MainLayout>
              <Categories />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/subcategories" element={
          <ProtectedRoute>
            <MainLayout>
              <SubCategories />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/roles" element={
          <ProtectedRoute>
            <MainLayout>
              <Roles />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/permissions" element={
          <ProtectedRoute>
            <MainLayout>
              <Permissions />
            </MainLayout>
          </ProtectedRoute>
        } />

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
