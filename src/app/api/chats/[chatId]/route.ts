import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function DELETE(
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

    // Delete all messages in the chat
    await db.message.deleteMany({
      where: {
        chatId: chatId
      }
    })

    // Delete the chat
    await db.chat.delete({
      where: {
        id: chatId
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete chat:', error)
    return NextResponse.json(
      { error: 'Failed to delete chat' },
      { status: 500 }
    )
  }
}