import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import ZAI from 'z-ai-web-dev-sdk'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ characterId: string }> }
) {
  try {
    const { characterId } = await params
    
    // Get current user from headers
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    // Find or create a chat for this user and character
    let chat = await db.chat.findFirst({
      where: {
        characterId: characterId,
        userId: user.id
      },
      include: {
        messages: {
          orderBy: {
            createdAt: 'asc'
          }
        }
      }
    })

    if (!chat) {
      // Create a new chat
      chat = await db.chat.create({
        data: {
          characterId: characterId,
          userId: user.id,
          title: '新聊天'
        },
        include: {
          messages: {
            orderBy: {
              createdAt: 'asc'
            }
          }
        }
      })
    }

    return NextResponse.json(chat.messages)
  } catch (error) {
    console.error('Failed to fetch messages:', error)
    return NextResponse.json(
      { error: 'Failed to fetch messages' },
      { status: 500 }
    )
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ characterId: string }> }
) {
  try {
    const { characterId } = await params
    const body = await request.json()
    const { content } = body

    // Get current user from headers
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Find or create a chat
    let chat = await db.chat.findFirst({
      where: {
        characterId: characterId,
        userId: user.id
      }
    })

    if (!chat) {
      chat = await db.chat.create({
        data: {
          characterId: characterId,
          userId: user.id,
          title: content.substring(0, 50)
        }
      })
    }

    // Save user message
    const userMessage = await db.message.create({
      data: {
        content,
        role: 'USER',
        chatId: chat.id,
        userId: user.id
      }
    })

    // Update user profile statistics
    await db.userProfile.update({
      where: { userId: user.id },
      data: {
        experience: {
          increment: 5
        }
      }
    })

    // Get character details for AI response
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

    // Generate AI response using ZAI
    const zai = await ZAI.create()
    
    const systemPrompt = `你是${character.name}。${character.description || ''}。 
    ${character.firstMessage ? `你的第一条消息应该是：${character.firstMessage}` : ''}。
    请保持角色设定，以${character.name}的身份回应。`

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: content
        }
      ]
    })

    const aiResponse = completion.choices[0]?.message?.content || '我明白了。告诉我更多。'

    // Save AI response
    const aiMessage = await db.message.create({
      data: {
        content: aiResponse,
        role: 'ASSISTANT',
        chatId: chat.id,
        characterId: characterId
      }
    })

    return NextResponse.json(aiMessage)
  } catch (error) {
    console.error('Failed to send message:', error)
    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    )
  }
}