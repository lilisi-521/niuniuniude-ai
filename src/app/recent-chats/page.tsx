'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { MessageSquare, Pin, Trash2, MoreVertical, Plus } from 'lucide-react'
import { UserAvatar, AuthButtons } from '@/components/auth/UserAvatar'
import { useAuth } from '@/contexts/AuthContext'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import Link from 'next/link'

interface Chat {
  id: string
  title: string
  characterId: string
  character: {
    id: string
    name: string
    description?: string
    avatar?: string
  }
  lastMessage?: {
    content: string
    createdAt: string
  }
  isPinned: boolean
  createdAt: string
  updatedAt: string
}

export default function RecentChatsPage() {
  const router = useRouter()
  const [chats, setChats] = useState<Chat[]>([])
  const [loading, setLoading] = useState(true)
  const { isAuthenticated, isInitialized } = useAuth()

  // Redirect to login if not authenticated and initialization is complete
  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      console.log('RecentChatsPage: User not authenticated, redirecting to login...')
      router.push('/login')
    }
  }, [isAuthenticated, isInitialized, router])

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      fetchChats()
    }
  }, [isInitialized, isAuthenticated])

  const fetchChats = async () => {
    try {
      const response = await fetchWithAuth('/api/recent-chats')
      if (response.ok) {
        const data = await response.json()
        setChats(data)
      }
    } catch (error) {
      console.error('Failed to fetch chats:', error)
    } finally {
      setLoading(false)
    }
  }

  const togglePin = async (chatId: string) => {
    try {
      const response = await fetchWithAuth(`/api/chats/${chatId}/pin`, {
        method: 'POST'
      })
      if (response.ok) {
        setChats(prev => prev.map(chat => 
          chat.id === chatId ? { ...chat, isPinned: !chat.isPinned } : chat
        ))
      }
    } catch (error) {
      console.error('Failed to toggle pin:', error)
    }
  }

  const deleteChat = async (chatId: string) => {
    if (!confirm('确定要删除这个聊天记录吗？')) return

    try {
      const response = await fetchWithAuth(`/api/chats/${chatId}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        setChats(prev => prev.filter(chat => chat.id !== chatId))
      }
    } catch (error) {
      console.error('Failed to delete chat:', error)
    }
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) {
      return '刚刚'
    } else if (diffInHours < 24) {
      return `${diffInHours}小时前`
    } else if (diffInHours < 48) {
      return '昨天'
    } else {
      return date.toLocaleDateString('zh-CN')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">加载中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <h1 className="text-xl font-bold">聊天AI</h1>
              <div className="hidden md:flex space-x-6">
                <a href="/" className="text-muted-foreground hover:text-primary transition-colors">首页</a>
                <a href="/recent-chats" className="text-foreground hover:text-primary transition-colors font-medium">最近聊天</a>
                <a href="/my-characters" className="text-muted-foreground hover:text-primary transition-colors">我的角色</a>
                <a href="/my-likes" className="text-muted-foreground hover:text-primary transition-colors">我的喜欢</a>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button size="sm" className="bg-pink-500 hover:bg-pink-600" onClick={() => router.push('/create')}>
                <Plus className="h-4 w-4 mr-2" />
                创建
              </Button>
              {!isInitialized ? (
                <div className="h-8 w-8 rounded-full bg-muted animate-pulse"></div>
              ) : (
                isAuthenticated ? <UserAvatar /> : <AuthButtons />
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Header */}
      <div className="border-b p-4">
        <div className="container mx-auto">
          <h1 className="text-2xl font-bold">最近聊天</h1>
          <p className="text-muted-foreground mt-1">查看你最近的对话记录</p>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto p-4">
        {chats.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">还没有聊天记录</h3>
            <p className="text-muted-foreground mb-4">
              开始与AI角色对话，你的聊天记录将显示在这里
            </p>
            <Link href="/">
              <Button className="bg-pink-500 hover:bg-pink-600">
                浏览角色
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {chats.map((chat) => (
              <Card key={chat.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 flex-1">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={chat.character.avatar} alt={chat.character.name} />
                        <AvatarFallback>
                          {chat.character.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold truncate">{chat.character.name}</h3>
                          {chat.isPinned && (
                            <Pin className="h-4 w-4 text-primary" fill="currentColor" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">
                          {chat.lastMessage?.content || '开始对话...'}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-xs text-muted-foreground">
                            {formatTime(chat.lastMessage?.createdAt || chat.updatedAt)}
                          </span>
                          <Badge variant="secondary" className="text-xs">
                            {chat.character._count?.chats || 0} 人聊过
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => togglePin(chat.id)}
                        className="h-8 w-8 p-0"
                      >
                        <Pin className={`h-4 w-4 ${chat.isPinned ? 'text-primary fill-current' : ''}`} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteChat(chat.id)}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <Link href={`/chat/${chat.characterId}`}>
                        <Button size="sm" className="bg-pink-500 hover:bg-pink-600">
                          聊天
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}