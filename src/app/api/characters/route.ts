import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const characters = await db.character.findMany({
      where: {
        visibility: 'PUBLIC'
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

    // Transform the data to include isLiked field
    const transformedCharacters = characters.map(character => ({
      ...character,
      isLiked: character.likes.length > 0
    }))

    return NextResponse.json(transformedCharacters)
  } catch (error) {
    console.error('Failed to fetch characters:', error)
    return NextResponse.json(
      { error: 'Failed to fetch characters' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, description, avatar, firstMessage, categories, visibility, gender, sfw, creatorId } = body

    const character = await db.character.create({
      data: {
        name,
        description,
        avatar,
        firstMessage,
        categories: JSON.stringify(categories || []),
        visibility,
        gender,
        sfw,
        creatorId
      },
      include: {
        creator: {
          select: {
            name: true
          }
        }
      }
    })

    return NextResponse.json(character)
  } catch (error) {
    console.error('Failed to create character:', error)
    return NextResponse.json(
      { error: 'Failed to create character' },
      { status: 500 }
    )
  }
}