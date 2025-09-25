import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const likedCharacters = await db.character.findMany({
      where: {
        likes: {
          some: {
            userId: 'cmfz9qsvt0000tyvmjqju8dci' // Use the actual user ID from database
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
            userId: 'cmfz9qsvt0000tyvmjqju8dci' // Use the actual user ID from database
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