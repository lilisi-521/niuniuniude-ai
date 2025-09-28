import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { getServer } from '@/lib/socket'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { characterId } = body
    
    if (!characterId) {
      return NextResponse.json(
        { error: 'Character ID is required' },
        { status: 400 }
      )
    }

    // Get current user from headers
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if character exists
    const character = await db.character.findUnique({
      where: {
        id: characterId
      }
    })

    if (!character) {
      return NextResponse.json(
        { error: 'Character not found' },
        { status: 404 }
      )
    }

    // Check if chat already exists for this user and character
    const existingChat = await db.chat.findFirst({
      where: {
        userId: user.id,
        characterId: characterId
      }
    })

    if (existingChat) {
      return NextResponse.json({
        message: 'Chat already exists',
        chat: existingChat
      })
    }

    // Create new chat
    const chat = await db.chat.create({
      data: {
        userId: user.id,
        characterId: characterId,
        title: character.name
      }
    })

    // Get updated chats count for this character
    const chatsCount = await db.chat.count({
      where: {
        characterId: characterId
      }
    })

    // Update user profile statistics
    await db.userProfile.update({
      where: { userId: user.id },
      data: {
        totalChatsInitiated: {
          increment: 1
        },
        experience: {
          increment: 50
        }
      }
    })

    // Get Socket.IO server and emit real-time update
    const io = getServer()
    if (io) {
      io.to(`character-${characterId}`).emit('character-chat-update', {
        characterId: characterId,
        chatsCount: chatsCount,
        userId: user.id,
        timestamp: new Date().toISOString()
      })
    }

    return NextResponse.json({
      message: 'Chat created successfully',
      chat,
      chatsCount
    })
  } catch (error) {
    console.error('Failed to create chat:', error)
    return NextResponse.json(
      { error: 'Failed to create chat' },
      { status: 500 }
    )
  }
}