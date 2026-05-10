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
      query: (data) => ({ url: '/register', method: 'POST', data })
    }),
    profile: builder.query<any, void>({
      query: () => ({ url: '/profile', method: 'GET' })
    })
  })
})

export const { useLoginMutation, useRegisterMutation, useProfileQuery } = api
