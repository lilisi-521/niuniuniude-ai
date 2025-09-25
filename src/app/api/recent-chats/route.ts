import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    // Get all chats for the user with character info and last message
    const chats = await db.chat.findMany({
      where: {
        userId: 'cmfz9qsvt0000tyvmjqju8dci' // Use the actual user ID from database
      },
      include: {
        character: {
          include: {
            _count: {
              select: {
                chats: true
              }
            }
          }
        },
        messages: {
          orderBy: {
            createdAt: 'desc'
          },
          take: 1
        }
      },
      orderBy: [
        { isPinned: 'desc' },
        { updatedAt: 'desc' }
      ]
    })

    // Transform the data to include last message info
    const transformedChats = chats.map(chat => ({
      id: chat.id,
      title: chat.title,
      characterId: chat.characterId,
      character: chat.character,
      lastMessage: chat.messages[0] ? {
        content: chat.messages[0].content,
        createdAt: chat.messages[0].createdAt
      } : undefined,
      isPinned: chat.isPinned || false,
      createdAt: chat.createdAt,
      updatedAt: chat.updatedAt
    }))

    return NextResponse.json(transformedChats)
  } catch (error) {
    console.error('Failed to fetch recent chats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch recent chats' },
      { status: 500 }
    )
  }
}