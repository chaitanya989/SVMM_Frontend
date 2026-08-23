import { createApi } from '@reduxjs/toolkit/query/react'
import { axiosBaseQuery } from './baseQuery'

export const api = createApi({
  reducerPath: 'api',
  baseQuery: axiosBaseQuery(),
  keepUnusedDataFor: 0,
  tagTypes: ['Role', 'User', 'Category', 'SubCategory', 'Permission', 'Profile', 'Donation', 'Expense'] as const,
  endpoints: (builder) => ({
    login: builder.mutation<{ token: string; user: unknown }, { email: string; password: string }>({
      query: (data) => ({ url: '/api/auth/login', method: 'POST', data })
    }),
    register: builder.mutation<{ token: string; user: unknown }, { email: string; password: string; name: string }>({
      query: (data) => ({ url: '/api/auth/register', method: 'POST', data })
    }),
    profile: builder.query<{
      data: any; user: unknown
    }, void>({
      query: () => ({ url: '/api/auth/me', method: 'GET' })
    }),
    logout: builder.mutation<{ message: string }, void>({
      query: () => ({ url: '/api/auth/logout', method: 'POST' })
    }),
    // Roles
    getRoles: builder.query<any, { page?: number }>({
      query: (params) => ({ url: '/api/roles', method: 'GET', params })
    }),
    getRoleById: builder.query<{ role: unknown }, number>({
      query: (id) => ({ url: `/api/roles/${id}`, method: 'GET' })
    }),
    createRole: builder.mutation<{ role: unknown }, { name: string; permissions: string[] }>({
      query: (data) => ({ url: '/api/roles', method: 'POST', data })
    }),
    updateRole: builder.mutation<{ role: unknown }, { id: number; data: { name: string; permissions: string[] } }>({
      query: ({ id, data }) => ({ url: `/api/roles/${id}`, method: 'PUT', data })
    }),
    deleteRole: builder.mutation<{ message: string }, number>({
      query: (id) => ({ url: `/api/roles/${id}`, method: 'DELETE' })
    }),
    // Users
    getUsers: builder.query<any, { page?: number }>({
      query: (params) => ({ url: '/api/users', method: 'GET', params })
    }),
    getActiveUserCount: builder.query<any, { search?: string }>({
      query: (params) => ({ url: '/api/users/active-count', method: 'GET', params })
    }),
    getUserById: builder.query<{ user: unknown }, number>({
      query: (id) => ({ url: `/api/users/${id}`, method: 'GET' })
    }),
    createUser: builder.mutation<{ user: unknown }, { email: string; password: string; name: string; roleId: number }>({
      query: (data) => ({ url: '/api/users', method: 'POST', data })
    }),
    updateUser: builder.mutation<{ user: unknown }, { id: number; data: { email: string; password: string; name: string; roleId: number } }>({
      query: ({ id, data }) => ({ url: `/api/users/${id}`, method: 'PUT', data })
    }),
    deleteUser: builder.mutation<{ message: string }, number>({
      query: (id) => ({ url: `/api/users/${id}`, method: 'DELETE' })
    }),
    // Categories
    getCategories: builder.query<{ data: unknown[] }, void>({
      query: () => ({ url: '/api/categories', method: 'GET' })
    }),
    getCategoryById: builder.query<{ category: unknown }, number>({
      query: (id) => ({ url: `/api/categories/${id}`, method: 'GET' })
    }),
    createCategory: builder.mutation<{ category: unknown }, { name: string; description?: string }>({
      query: (data) => ({ url: '/api/categories', method: 'POST', data })
    }),
    updateCategory: builder.mutation<{ category: unknown }, { id: number; data: { name: string; description?: string } }>({
      query: ({ id, data }) => ({ url: `/api/categories/${id}`, method: 'PUT', data })
    }),
    deleteCategory: builder.mutation<{ message: string }, number>({
      query: (id) => ({ url: `/api/categories/${id}`, method: 'DELETE' })
    }),
    // SubCategories
    getSubCategories: builder.query<{ data: unknown[] }, void>({
      query: () => ({ url: '/api/subcategories', method: 'GET' })
    }),
    getSubCategoryById: builder.query<{ subcategory: unknown }, number>({
      query: (id) => ({ url: `/api/subcategories/${id}`, method: 'GET' })
    }),
    createSubCategory: builder.mutation<{ subcategory: unknown }, { name: string; description?: string; categoryId: number }>({
      query: (data) => ({ url: '/api/subcategories', method: 'POST', data })
    }),
    updateSubCategory: builder.mutation<{ subcategory: unknown }, { id: number; data: { name: string; description?: string; categoryId: number } }>({
      query: ({ id, data }) => ({ url: `/api/subcategories/${id}`, method: 'PUT', data })
    }),
    deleteSubCategory: builder.mutation<{ message: string }, number>({
      query: (id) => ({ url: `/api/subcategories/${id}`, method: 'DELETE' })
    }),
    // Permissions
    getPermissions: builder.query<any, void>({
      query: () => ({ url: '/api/permissions', method: 'GET' })
    }),
    getPermissionById: builder.query<{ permission: unknown }, number>({
      query: (id) => ({ url: `/api/permissions/${id}`, method: 'GET' })
    }),
    createPermission: builder.mutation<{ permission: unknown }, { permission_name: string; permission_description?: string }>({
      query: (data) => ({ url: '/api/permissions', method: 'POST', data }),
      invalidatesTags: ['Permission']
    }),
    updatePermission: builder.mutation<{ permission: unknown }, { id: number; permission_name?: string; permission_description?: string }>({
      query: ({ id, ...data }) => ({ url: `/api/permissions/${id}`, method: 'PUT', data }),
      invalidatesTags: ['Permission']
    }),
    deletePermission: builder.mutation<{ message: string }, number>({
      query: (id) => ({ url: `/api/permissions/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Permission']
    }),
    getRolePermissions: builder.query<any, number>({
      query: (roleId) => ({ url: `/api/roles/${roleId}/permissions`, method: 'GET' }),
      providesTags: ['Role']
    }),
    updateRolePermissions: builder.mutation<any, { roleId: number; permissionIds: number[] }>({
      query: ({ roleId, permissionIds }) => ({
        url: `/api/roles/${roleId}/permissions`,
        method: 'PUT',
        data: {
          permissions: permissionIds
        }
      }),
      invalidatesTags: ['Role']
    }),
    // Donations
    getDonations: builder.query<any, { page: number }>({
      query: ({ page }) => ({
        url: '/api/donations',
        method: 'GET',
        params: { page, limit: 10 }
      }),
      providesTags: ['Donation'],
    }),
    getDonationCount: builder.query<any, { year: number }>({
      query: ({ year }) => ({
        url: `/api/donations/${year}/count`,
        method: 'GET',
      }),
      providesTags: ['Donation'],
    }),
    createDonation: builder.mutation<any, any>({
      query: (data) => ({
        url: '/api/donations',
        method: 'POST',
        data,
      }),
      invalidatesTags: ['Donation'],
    }),
    updateDonation: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: `/api/donations/${id}`,
        method: 'PUT',
        data: payload,
      }),
      invalidatesTags: ['Donation'],
    }),
    receiveDonation: builder.mutation({
      query: ({ id, treasurer_remarks }) => ({
        url: `/api/donations/${id}/receive`,
        method: 'PUT',
        data: { treasurer_remarks },
      }),
      invalidatesTags: ['Donation'],
    }),
    deleteDonation: builder.mutation<any, number>({
      query: (id) => ({
        url: `/api/donations/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Donation'],
    }),
    // Expenses
    getExpenses: builder.query<any, { page: number }>({
      query: ({ page }) => ({
        url: '/api/expenses',
        method: 'GET',
        params: { page, limit: 10 }
      }),
      providesTags: ['Expense'],
    }),
    getExpenseCount: builder.query<any, { year: number }>({
      query: ({ year }) => ({
        url: `/api/expenses/${year}/count`,
        method: 'GET',
      }),
      providesTags: ['Expense'],
    }),
    createExpense: builder.mutation<any, any>({
      query: (data) => ({
        url: '/api/expenses',
        method: 'POST',
        data,
      }),
      invalidatesTags: ['Expense'],
    }),
    updateExpense: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: `api/expenses/${id}`,
        method: 'PUT',
        data: payload,
      }),
      invalidatesTags: ['Expense'],
    }),

    reviewExpense: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: `/api/expenses/${id}/review`,
        method: 'PUT',
        data: payload,
      }),
      invalidatesTags: ['Expense'],
    }),
    deleteExpense: builder.mutation<any, number>({
      query: (id) => ({
        url: `/api/expenses/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Expense'],
    }),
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
  useGetActiveUserCountQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useGetCategoriesQuery,
  useGetCategoryByIdQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useGetSubCategoriesQuery,
  useGetSubCategoryByIdQuery,
  useCreateSubCategoryMutation,
  useUpdateSubCategoryMutation,
  useDeleteSubCategoryMutation,
  useGetPermissionsQuery,
  useGetPermissionByIdQuery,
  useCreatePermissionMutation,
  useUpdatePermissionMutation,
  useDeletePermissionMutation,
  useGetRolePermissionsQuery,
  useUpdateRolePermissionsMutation,
  useGetDonationsQuery,
  useGetDonationCountQuery,
  useCreateDonationMutation,
  useUpdateDonationMutation,
  useDeleteDonationMutation,
  useReceiveDonationMutation,
  useGetExpensesQuery,
  useGetExpenseCountQuery,
  useCreateExpenseMutation,
  useUpdateExpenseMutation,
  useDeleteExpenseMutation,
  useReviewExpenseMutation,
} = api
