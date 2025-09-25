import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const { chatId } = await params
    
    // Find the chat
    const chat = await db.chat.findUnique({
      where: {
        id: chatId
      }
    })

    if (!chat) {
      return NextResponse.json(
        { error: 'Chat not found' },
        { status: 404 }
      )
    }

    // Check if the chat belongs to the user
    if (chat.userId !== 'cmfz9qsvt0000tyvmjqju8dci') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    // Toggle pin status
    const updatedChat = await db.chat.update({
      where: {
        id: chatId
      },
      data: {
        isPinned: !chat.isPinned
      }
    })

    return NextResponse.json({ 
      success: true, 
      isPinned: updatedChat.isPinned 
    })
  } catch (error) {
    console.error('Failed to toggle pin:', error)
    return NextResponse.json(
      { error: 'Failed to toggle pin' },
      { status: 500 }
    )
  }
}