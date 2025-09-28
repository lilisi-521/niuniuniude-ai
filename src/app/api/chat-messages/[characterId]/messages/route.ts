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

    // 获取最近的对话历史，用于生成更相关的回复
    const recentMessages = await db.message.findMany({
      where: { chatId: chat.id },
      orderBy: { createdAt: 'desc' },
      take: 5 // 获取最近5条消息
    })
    
    // 根据角色设定和用户输入生成动态回复
    const generateDynamicResponse = () => {
      // 基础角色信息
      const roleInfo = {
        name: character.name,
        description: character.description || '',
        personality: character.personality || '',
        background: character.background || '',
        firstMessage: character.firstMessage || ''
      }
      
      // 简单的关键词匹配来生成更相关的回复
      const userInput = content.toLowerCase()
      
      // 如果是第一条消息，使用角色的firstMessage
      if (recentMessages.length <= 1) {
        return roleInfo.firstMessage || `你好！我是${roleInfo.name}。${roleInfo.description ? roleInfo.description : '很高兴能和你聊天！'}`
      }
      
      // 根据用户输入的关键词生成不同的回复
      if (userInput.includes('你好') || userInput.includes('嗨') || userInput.includes('哈喽')) {
        return `你好！很高兴再次和你交流，我是${roleInfo.name}。今天有什么我可以帮助你的吗？`
      }
      
      if (userInput.includes('你是谁') || userInput.includes('介绍') || userInput.includes('身份')) {
        return `我是${roleInfo.name}。${roleInfo.description ? roleInfo.description + ' ' : ''}${roleInfo.background ? roleInfo.background : '我是一个AI助手，随时为你提供帮助。'}`
      }
      
      if (userInput.includes('喜欢') || userInput.includes('爱好')) {
        return roleInfo.personality ? 
          `${roleInfo.personality}` : 
          `作为${roleInfo.name}，我${Math.random() > 0.5 ? '喜欢交流和帮助他人' : '专注于提供有用的信息和建议'}`
      }
      
      if (userInput.includes('再见') || userInput.includes('拜拜') || userInput.includes('下次聊')) {
        return `好的，很高兴和你聊天！下次有需要时，随时来找我。再见！`
      }
      
      // 生成一些通用的回复模板，并随机选择一个
      const genericResponses = [
        `这个问题很有趣！作为${roleInfo.name}，我认为${Math.random() > 0.5 ? '这值得深入探讨' : '有很多不同的角度可以考虑'}`,
        `谢谢你的提问！关于这个，我可以分享一些见解：${Math.random() > 0.5 ? '每个情况都有其独特性' : '我们可以从多个维度来思考'}`,
        `我理解你的想法。作为${roleInfo.name}，我想补充一点：${Math.random() > 0.5 ? '保持开放的心态很重要' : '细节往往决定成败'}`,
        `这是个很好的话题！${roleInfo.name}认为${Math.random() > 0.5 ? '我们应该综合考虑各种因素' : '实践是检验真理的唯一标准'}`
      ]
      
      return genericResponses[Math.floor(Math.random() * genericResponses.length)]
    }
    
    const aiResponse = generateDynamicResponse()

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