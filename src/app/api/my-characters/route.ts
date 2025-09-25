import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const characters = await db.character.findMany({
      where: {
        creatorId: 'cmfz9qsvt0000tyvmjqju8dci' // Use the actual user ID from database
      },
      include: {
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

    // Transform the data to include isLiked field
    const transformedCharacters = characters.map(character => ({
      ...character,
      isLiked: character.likes.length > 0
    }))

    return NextResponse.json(transformedCharacters)
  } catch (error) {
    console.error('Failed to fetch user characters:', error)
    return NextResponse.json(
      { error: 'Failed to fetch characters' },
      { status: 500 }
    )
  }
}