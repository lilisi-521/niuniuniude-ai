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

    // Get all chats for the user with character info and last message
    const chats = await db.chat.findMany({
      where: {
        userId: user.id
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