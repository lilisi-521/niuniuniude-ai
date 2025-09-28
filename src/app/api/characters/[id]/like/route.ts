import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { getServer } from '@/lib/socket'

export async function POST(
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
    
    // Check if already liked
    const existingLike = await db.like.findUnique({
      where: {
        userId_characterId: {
          userId: user.id,
          characterId: id
        }
      }
    })

    if (existingLike) {
      return NextResponse.json(
        { error: 'Character already liked' },
        { status: 400 }
      )
    }

    // Create like
    const like = await db.like.create({
      data: {
        userId: user.id,
        characterId: id
      }
    })

    // Get updated likes count
    const likesCount = await db.like.count({
      where: {
        characterId: id
      }
    })

    // Update user profile statistics
    await db.userProfile.update({
      where: { userId: user.id },
      data: {
        totalLikesReceived: {
          increment: 1
        },
        experience: {
          increment: 10
        }
      }
    })

    // Get Socket.IO server and emit real-time update
    const io = getServer()
    if (io) {
      io.to(`character-${id}`).emit('character-like-update', {
        characterId: id,
        likesCount: likesCount,
        userId: user.id,
        timestamp: new Date().toISOString()
      })
    }

    return NextResponse.json({ 
      success: true, 
      likesCount,
      likeId: like.id 
    })
  } catch (error) {
    console.error('Failed to like character:', error)
    return NextResponse.json(
      { error: 'Failed to like character' },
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
    
    await db.like.delete({
      where: {
        userId_characterId: {
          userId: user.id,
          characterId: id
        }
      }
    })

    // Get updated likes count
    const likesCount = await db.like.count({
      where: {
        characterId: id
      }
    })

    // Update user profile statistics
    await db.userProfile.update({
      where: { userId: user.id },
      data: {
        totalLikesReceived: {
          decrement: 1
        },
        experience: {
          decrement: 10
        }
      }
    })

    // Get Socket.IO server and emit real-time update
    const io = getServer()
    if (io) {
      io.to(`character-${id}`).emit('character-like-update', {
        characterId: id,
        likesCount: likesCount,
        userId: user.id,
        timestamp: new Date().toISOString()
      })
    }

    return NextResponse.json({ 
      success: true, 
      likesCount 
    })
  } catch (error) {
    console.error('Failed to unlike character:', error)
    return NextResponse.json(
      { error: 'Failed to unlike character' },
      { status: 500 }
    )
  }
}