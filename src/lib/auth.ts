import { db } from '@/lib/db'

// Server-side function to get current user from headers
export async function getCurrentUser() {
  try {
    // Check if we're on the server side
    if (typeof window === 'undefined') {
      // Import headers only on server side
      const { headers } = await import('next/headers')
      const headersList = await headers()
      const userId = headersList.get('x-user-id')
      
      if (!userId) {
        return null
      }

      const user = await db.user.findUnique({
        where: { id: userId },
        include: {
          userProfile: true,
        }
      })

      return user
    }
    
    return null
  } catch (error) {
    console.error('Get current user error:', error)
    return null
  }
}

export async function requireAuth() {
  const user = await getCurrentUser()
  
  if (!user) {
    throw new Error('Unauthorized')
  }
  
  return user
}

// Client-side utility to get user from localStorage
export function getStoredUser() {
  if (typeof window === 'undefined') {
    return null
  }
  
  try {
    const userData = localStorage.getItem('user-data')
    return userData ? JSON.parse(userData) : null
  } catch (error) {
    console.error('Error getting stored user:', error)
    return null
  }
}

// Client-side utility to add user ID to request headers
export function getUserHeaders() {
  const user = getStoredUser()
  return user ? { 'x-user-id': user.id } : {}
}