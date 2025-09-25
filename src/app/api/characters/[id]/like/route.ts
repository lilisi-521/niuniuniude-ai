import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    // Check if already liked
    const existingLike = await db.like.findUnique({
      where: {
        userId_characterId: {
          userId: 'cmfz9qsvt0000tyvmjqju8dci', // Use the actual user ID from database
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
        userId: 'cmfz9qsvt0000tyvmjqju8dci',
        characterId: id
      }
    })

    return NextResponse.json(like)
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
    await db.like.delete({
      where: {
        userId_characterId: {
          userId: 'cmfz9qsvt0000tyvmjqju8dci',
          characterId: id
        }
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to unlike character:', error)
    return NextResponse.json(
      { error: 'Failed to unlike character' },
      { status: 500 }
    )
  }
}