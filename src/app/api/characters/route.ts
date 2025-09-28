import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') // For getting user's private characters
    
    let whereClause = {}
    
    if (userId) {
      // Get user's characters (both public and private)
      whereClause = {
        creatorId: userId
      }
    } else {
      // Get only public characters for homepage
      whereClause = {
        visibility: 'PUBLIC'
      }
    }
    
    const characters = await db.character.findMany({
      where: whereClause,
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
            userId: userId || 'default' // Only check likes if userId is provided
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
    const { name, description, avatar, firstMessage, categories, visibility, gender, sfw, voice } = body
    
    // Get current user from headers
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const character = await db.character.create({
      data: {
        name,
        description,
        avatar,
        firstMessage,
        categories: JSON.stringify(categories || []),
        visibility: visibility || 'PUBLIC',
        gender,
        sfw: sfw !== undefined ? sfw : true,
        voice: voice || 'FEMALE_GENTLE',
        creatorId: user.id
      },
      include: {
        creator: {
          select: {
            name: true
          }
        }
      }
    })

    // Update user profile statistics
    await db.userProfile.update({
      where: { userId: user.id },
      data: {
        charactersCreated: {
          increment: 1
        },
        experience: {
          increment: 100
        }
      }
    })

    return NextResponse.json(character)
  } catch (error) {
    console.error('Failed to create character:', error)
    
    // 提供更详细的错误信息
    let errorMessage = 'Failed to create character'
    if (error instanceof Error) {
      // 检查是否是数据库验证错误
      if (error.message.includes('Unique constraint failed')) {
        errorMessage = '角色名称已存在，请使用其他名称'
      } else if (error.message.includes('required')) {
        errorMessage = '缺少必填字段，请检查表单填写'
      } else {
        errorMessage = error.message
      }
    }
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}