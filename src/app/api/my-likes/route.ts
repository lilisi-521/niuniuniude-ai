import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET() {
  try {
    // Get current user from headers
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const likedCharacters = await db.character.findMany({
      where: {
        likes: {
          some: {
            userId: user.id
          }
        }
      },
      include: {
        creator: {
          select: {
            name: true
          }
        },
        _count: {
          select: {
            likes: true,
            chats: true
          }
        },
        likes: {
          where: {
            userId: user.id
          },
          select: {
            id: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Transform the data to include isLiked field (should always be true for liked characters)
    const transformedCharacters = likedCharacters.map(character => ({
      ...character,
      isLiked: true
    }))

    return NextResponse.json(transformedCharacters)
  } catch (error) {
    console.error('Failed to fetch liked characters:', error)
    return NextResponse.json(
      { error: 'Failed to fetch liked characters' },
      { status: 500 }
    )
  }
}