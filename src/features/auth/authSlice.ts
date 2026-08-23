import { createSlice } from '@reduxjs/toolkit'

interface User {
  user_id: number
  first_name: string
  last_name: string
  email: string
  role_name: string
  permissions: string[]
}

interface AuthState {
  user: User | null
  token: string | null
}

const initialState: AuthState = {
  user: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user') || '{}') : null,
  token: localStorage.getItem('token')
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const userProfile = action.payload.user || action.payload.data || action.payload;
      state.user = userProfile;
      state.token = action.payload.token || state.token;
      localStorage.setItem('user', JSON.stringify(userProfile))
      if (action.payload.token) {
        localStorage.setItem('token', action.payload.token)
      }
    },
    logout: (state) => {
      state.user = null
      state.token = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
  }
})

export const { setCredentials, logout } = authSlice.actions
export default authSlice.reducer
