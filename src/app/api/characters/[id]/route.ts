import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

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

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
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

    // In a real app, you would check if the character belongs to the authenticated user
    // For now, we'll allow deletion of any character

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