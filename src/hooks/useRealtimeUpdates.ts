'use client'

import { useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'

interface RealtimeUpdateHandlers {
  onLikeUpdate?: (data: {
    characterId: string
    likesCount: number
    userId: string
    timestamp: string
  }) => void
  onChatUpdate?: (data: {
    characterId: string
    chatsCount: number
    userId: string
    timestamp: string
  }) => void
}

export function useRealtimeUpdates(characterId?: string, handlers?: RealtimeUpdateHandlers) {
  const socketRef = useRef<Socket | null>(null)
  const isConnectedRef = useRef(false)

  useEffect(() => {
    // Initialize Socket.IO connection
    const socket = io({
      path: '/api/socketio',
      transports: ['websocket', 'polling']
    })

    socketRef.current = socket

    socket.on('connect', () => {
      console.log('Socket.IO connected:', socket.id)
      isConnectedRef.current = true
      
      // Join character room if characterId is provided
      if (characterId) {
        socket.emit('join-character-room', characterId)
        console.log(`Joined character room: ${characterId}`)
      }
    })

    socket.on('disconnect', () => {
      console.log('Socket.IO disconnected')
      isConnectedRef.current = false
    })

    // Listen for like updates
    socket.on('character-like-update', (data) => {
      console.log('Received like update:', data)
      handlers?.onLikeUpdate?.(data)
    })

    // Listen for chat updates
    socket.on('character-chat-update', (data) => {
      console.log('Received chat update:', data)
      handlers?.onChatUpdate?.(data)
    })

    return () => {
      // Clean up connection
      if (characterId && socketRef.current) {
        socketRef.current.emit('leave-character-room', characterId)
      }
      socketRef.current?.disconnect()
      socketRef.current = null
      isConnectedRef.current = false
    }
  }, [characterId, handlers])

  // Function to manually join/leave character rooms
  const joinCharacterRoom = (charId: string) => {
    if (socketRef.current && isConnectedRef.current) {
      socketRef.current.emit('join-character-room', charId)
      console.log(`Manually joined character room: ${charId}`)
    }
  }

  const leaveCharacterRoom = (charId: string) => {
    if (socketRef.current && isConnectedRef.current) {
      socketRef.current.emit('leave-character-room', charId)
      console.log(`Manually left character room: ${charId}`)
    }
  }

  return {
    isConnected: isConnectedRef.current,
    joinCharacterRoom,
    leaveCharacterRoom
  }
}

// Hook for updating character counts in real-time
export function useCharacterRealtimeUpdates(characterId: string) {
  const [likesCount, setLikesCount] = useState<number | null>(null)
  const [chatsCount, setChatsCount] = useState<number | null>(null)

  useRealtimeUpdates(characterId, {
    onLikeUpdate: (data) => {
      if (data.characterId === characterId) {
        setLikesCount(data.likesCount)
      }
    },
    onChatUpdate: (data) => {
      if (data.characterId === characterId) {
        setChatsCount(data.chatsCount)
      }
    }
  })

  return { likesCount, chatsCount }
}