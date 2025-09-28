import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { z } from 'zod'

const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  username: z.string().min(3, 'Username must be at least 3 characters').optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(1, 'Name is required').optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Basic validation
    const { email, username, password, name } = body
    
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await db.user.findFirst({
      where: {
        OR: [
          { email },
          ...(username ? [{ username }] : [])
        ]
      }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email or username already exists' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user
    const user = await db.user.create({
      data: {
        email,
        username: username || email.split('@')[0],
        password: hashedPassword,
        name: name || username || email.split('@')[0],
      },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        avatar: true,
        credits: true,
        accountStatus: true,
        createdAt: true,
      }
    })

    // Create user profile
    await db.userProfile.create({
      data: {
        userId: user.id,
      }
    })

    // Generate account ID
    const timestamp = Date.now().toString()
    const randomChars = Math.random().toString(36).substring(2, 8).toUpperCase()
    const accountId = `AI${user.id.substring(0, 4)}${timestamp.slice(-6)}${randomChars}`

    return NextResponse.json({
      message: 'User registered successfully',
      user: {
        ...user,
        accountId,
      }
    })

  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}