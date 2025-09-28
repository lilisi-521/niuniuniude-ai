// Custom fetch function that automatically adds user authentication headers
import { getUserHeaders } from './auth'

export async function fetchWithAuth(url: string, options: RequestInit = {}) {
  // Get user headers
  const userHeaders = getUserHeaders()
  
  // Merge with existing headers
  const headers = {
    'Content-Type': 'application/json',
    ...userHeaders,
    ...options.headers,
  }

  // Remove undefined headers
  const cleanHeaders = Object.fromEntries(
    Object.entries(headers).filter(([_, value]) => value !== undefined)
  )

  const fetchOptions: RequestInit = {
    ...options,
    headers: cleanHeaders,
  }

  return fetch(url, fetchOptions)
}

// For non-JSON requests (like file uploads)
export async function fetchWithAuthRaw(url: string, options: RequestInit = {}) {
  const userHeaders = getUserHeaders()
  
  const headers = {
    ...userHeaders,
    ...options.headers,
  }

  const cleanHeaders = Object.fromEntries(
    Object.entries(headers).filter(([_, value]) => value !== undefined)
  )

  const fetchOptions: RequestInit = {
    ...options,
    headers: cleanHeaders,
  }

  return fetch(url, fetchOptions)
}