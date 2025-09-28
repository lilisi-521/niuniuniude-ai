import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const character = await db.character.findUnique({
      where: {
        id: id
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
        }
      }
    })

    if (!character) {
      return NextResponse.json(
        { error: 'Character not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(character)
  } catch (error) {
    console.error('Failed to fetch character:', error)
    return NextResponse.json(
      { error: 'Failed to fetch character' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, description, avatar, firstMessage, categories, visibility, gender, sfw, voice } = body

    // Get current user from headers
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if character exists and belongs to user
    const existingCharacter = await db.character.findUnique({
      where: {
        id: id
      }
    })

    if (!existingCharacter) {
      return NextResponse.json(
        { error: 'Character not found' },
        { status: 404 }
      )
    }

    // Check if user owns the character
    if (existingCharacter.creatorId !== user.id) {
      return NextResponse.json(
        { error: 'You do not have permission to edit this character' },
        { status: 403 }
      )
    }

    // Update the character
    const updatedCharacter = await db.character.update({
      where: {
        id: id
      },
      data: {
        name,
        description,
        avatar,
        firstMessage,
        categories: JSON.stringify(categories || []),
        visibility,
        gender,
        sfw,
        voice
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
        }
      }
    })

    return NextResponse.json(updatedCharacter)
  } catch (error) {
    console.error('Failed to update character:', error)
    return NextResponse.json(
      { error: 'Failed to update character' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    // Get current user from headers
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    // Check if character exists and belongs to user
    const character = await db.character.findUnique({
      where: {
        id: id
      }
    })

    if (!character) {
      return NextResponse.json(
        { error: 'Character not found' },
        { status: 404 }
      )
    }

    // Check if user owns the character
    if (character.creatorId !== user.id) {
      return NextResponse.json(
        { error: 'You do not have permission to delete this character' },
        { status: 403 }
      )
    }

    // Delete related records first (likes, chats, messages)
    await db.like.deleteMany({
      where: {
        characterId: id
      }
    })

    const chats = await db.chat.findMany({
      where: {
        characterId: id
      }
    })

    if (chats.length > 0) {
      await db.message.deleteMany({
        where: {
          chatId: {
            in: chats.map(chat => chat.id)
          }
        }
      })
    }

    await db.chat.deleteMany({
      where: {
        characterId: id
      }
    })

    // Delete the character
    await db.character.delete({
      where: {
        id: id
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete character:', error)
    return NextResponse.json(
      { error: 'Failed to delete character' },
      { status: 500 }
    )
  }
}