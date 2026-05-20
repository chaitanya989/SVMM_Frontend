import { createApi } from '@reduxjs/toolkit/query/react'
import { axiosBaseQuery } from './baseQuery'

export const api = createApi({
  reducerPath: 'api',
  baseQuery: axiosBaseQuery(),
  endpoints: (builder) => ({
    login: builder.mutation<any, any>({
      query: (data) => ({ url: '/api/auth/login', method: 'POST', data })
    }),
    register: builder.mutation<any, any>({
      query: (data) => ({ url: '/api/auth/register', method: 'POST', data })
    }),
    profile: builder.query<any, void>({
      query: () => ({ url: '/api/auth/profile', method: 'GET' })
    }),
    logout: builder.mutation<any, void>({
      query: () => ({ url: '/api/auth/logout', method: 'POST' })
    }),
    // Roles
    getRoles: builder.query<any, { page?: number }>({
      query: (params) => ({ url: '/api/roles', method: 'GET', params })
    }),
    getRoleById: builder.query<any, number>({
      query: (id) => ({ url: `/api/roles/${id}`, method: 'GET' })
    }),
    createRole: builder.mutation<any, any>({
      query: (data) => ({ url: '/api/roles', method: 'POST', data })
    }),
    updateRole: builder.mutation<any, { id: number; data: any }>({
      query: ({ id, data }) => ({ url: `/api/roles/${id}`, method: 'PUT', data })
    }),
    deleteRole: builder.mutation<any, number>({
      query: (id) => ({ url: `/api/roles/${id}`, method: 'DELETE' })
    }),
    // Users
    getUsers: builder.query<any, void>({
      query: () => ({ url: '/api/users', method: 'GET' })
    }),
    getUserById: builder.query<any, number>({
      query: (id) => ({ url: `/api/users/${id}`, method: 'GET' })
    }),
    createUser: builder.mutation<any, any>({
      query: (data) => ({ url: '/api/users', method: 'POST', data })
    }),
    updateUser: builder.mutation<any, { id: number; data: any }>({
      query: ({ id, data }) => ({ url: `/api/users/${id}`, method: 'PUT', data })
    }),
    deleteUser: builder.mutation<any, number>({
      query: (id) => ({ url: `/api/users/${id}`, method: 'DELETE' })
    }),
    // Categories
    getCategories: builder.query<any, void>({
      query: () => ({ url: '/api/categories', method: 'GET' })
    }),
    getCategoryById: builder.query<any, number>({
      query: (id) => ({ url: `/api/categories/${id}`, method: 'GET' })
    }),
    createCategory: builder.mutation<any, any>({
      query: (data) => ({ url: '/api/categories', method: 'POST', data })
    }),
    updateCategory: builder.mutation<any, { id: number; data: any }>({
      query: ({ id, data }) => ({ url: `/api/categories/${id}`, method: 'PUT', data })
    }),
    deleteCategory: builder.mutation<any, number>({
      query: (id) => ({ url: `/api/categories/${id}`, method: 'DELETE' })
    }),
    // Permissions
    getPermissions: builder.query<any, void>({
      query: () => ({ url: '/api/permissions', method: 'GET' })
    }),
    getPermissionById: builder.query<any, number>({
      query: (id) => ({ url: `/api/permissions/${id}`, method: 'GET' })
    })
  })
})

export const {
  useLoginMutation,
  useRegisterMutation,
  useProfileQuery,
  useLogoutMutation,
  useGetRolesQuery,
  useGetRoleByIdQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useGetCategoriesQuery,
  useGetCategoryByIdQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useGetPermissionsQuery,
  useGetPermissionByIdQuery
} = api
