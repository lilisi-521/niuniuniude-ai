'use client'

import React, { createContext, useContext, useReducer, useEffect } from 'react'

interface User {
  id: string
  email: string
  username?: string
  name?: string
  avatar?: string
  credits: number
  accountStatus: string
  createdAt: string
  accountId: string
  userProfile?: {
    bio?: string
    location?: string
    website?: string
    totalLikesReceived: number
    totalChatsInitiated: number
    profileViews: number
    charactersCreated: number
    experience: number
    level: number
    storageUsed: number
    storageQuota: number
  }
}

interface AuthState {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
}

type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: User }
  | { type: 'LOGIN_ERROR' }
  | { type: 'LOGOUT' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'UPDATE_USER'; payload: Partial<User> }

const initialState: AuthState = {
  user: null,
  isLoading: true,
  isAuthenticated: false,
}

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN_START':
      return { ...state, isLoading: true }
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
      }
    case 'LOGIN_ERROR':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
      }
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
      }
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    case 'UPDATE_USER':
      return {
        ...state,
        user: state.user ? { ...state.user, ...action.payload } : null,
      }
    default:
      return state
  }
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>
  register: (data: {
    email: string
    username?: string
    password: string
    name?: string
  }) => Promise<void>
  logout: () => void
  updateUser: (data: Partial<User>) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const token = localStorage.getItem('auth-token')
        if (token) {
          // In a real app, you would validate the token here
          // For now, we'll just check if user data exists
          const userData = localStorage.getItem('user-data')
          if (userData) {
            const user = JSON.parse(userData)
            dispatch({ type: 'LOGIN_SUCCESS', payload: user })
          } else {
            dispatch({ type: 'LOGIN_ERROR' })
          }
        } else {
          dispatch({ type: 'LOGIN_ERROR' })
        }
      } catch (error) {
        console.error('Session check error:', error)
        dispatch({ type: 'LOGIN_ERROR' })
      }
    }

    checkSession()
  }, [])

  const login = async (email: string, password: string) => {
    dispatch({ type: 'LOGIN_START' })
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Login failed')
      }

      // Store user data (in a real app, you would store JWT token)
      localStorage.setItem('user-data', JSON.stringify(data.user))
      localStorage.setItem('auth-token', 'dummy-token') // Replace with real JWT
      
      dispatch({ type: 'LOGIN_SUCCESS', payload: data.user })
    } catch (error) {
      console.error('Login error:', error)
      dispatch({ type: 'LOGIN_ERROR' })
      throw error
    }
  }

  const register = async (data: {
    email: string
    username?: string
    password: string
    name?: string
  }) => {
    dispatch({ type: 'LOGIN_START' })
    
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      const responseData = await response.json()

      if (!response.ok) {
        throw new Error(responseData.error || 'Registration failed')
      }

      // Store user data
      localStorage.setItem('user-data', JSON.stringify(responseData.user))
      localStorage.setItem('auth-token', 'dummy-token') // Replace with real JWT
      
      dispatch({ type: 'LOGIN_SUCCESS', payload: responseData.user })
    } catch (error) {
      console.error('Registration error:', error)
      dispatch({ type: 'LOGIN_ERROR' })
      throw error
    }
  }

  const logout = () => {
    localStorage.removeItem('auth-token')
    localStorage.removeItem('user-data')
    dispatch({ type: 'LOGOUT' })
  }

  const updateUser = (data: Partial<User>) => {
    dispatch({ type: 'UPDATE_USER', payload: data })
    if (state.user) {
      const updatedUser = { ...state.user, ...data }
      localStorage.setItem('user-data', JSON.stringify(updatedUser))
    }
  }

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}