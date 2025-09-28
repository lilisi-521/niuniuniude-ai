'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Heart, MessageCircle, Plus, Search } from 'lucide-react'
import { UserAvatar, AuthButtons } from '@/components/auth/UserAvatar'
import { LoginPrompt } from '@/components/auth/LoginPrompt'
import { useAuth } from '@/contexts/AuthContext'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

interface Character {
  id: string
  name: string
  description?: string
  avatar?: string
  categories?: string
  visibility: 'PUBLIC' | 'PRIVATE'
  creator: {
    name?: string
  }
  _count?: {
    likes: number
    chats: number
  }
  isLiked?: boolean
}

export default function Home() {
  const router = useRouter()
  const [characters, setCharacters] = useState<Character[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const { isAuthenticated, isInitialized } = useAuth()
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null)

  const handleCreateClick = () => {
    if (!isInitialized) {
      setTimeout(() => {
        if (!isAuthenticated) {
          setShowLoginPrompt(true)
          setPendingAction(() => () => router.push('/create'))
        } else {
          router.push('/create')
        }
      }, 100)
      return
    }
    
    if (!isAuthenticated) {
      setShowLoginPrompt(true)
      setPendingAction(() => () => router.push('/create'))
    } else {
      router.push('/create')
    }
  }

  const handleChatClick = (characterId: string) => {
    if (!isInitialized) {
      setTimeout(() => {
        if (!isAuthenticated) {
          setShowLoginPrompt(true)
          setPendingAction(() => () => router.push(`/chat/${characterId}`))
        } else {
          router.push(`/chat/${characterId}`)
        }
      }, 100)
      return
    }
    
    if (!isAuthenticated) {
      setShowLoginPrompt(true)
      setPendingAction(() => () => router.push(`/chat/${characterId}`))
    } else {
      router.push(`/chat/${characterId}`)
    }
  }

  const handleLikeClick = async (characterId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    
    if (!isInitialized) {
      setTimeout(() => {
        if (!isAuthenticated) {
          setShowLoginPrompt(true)
          setPendingAction(() => () => handleLikeClick(characterId, e))
        } else {
          handleLikeClick(characterId, e)
        }
      }, 100)
      return
    }
    
    if (!isAuthenticated) {
      setShowLoginPrompt(true)
      setPendingAction(() => () => handleLikeClick(characterId, e))
      return
    }
    
    try {
      const character = characters.find(c => c.id === characterId)
      if (!character) return

      const response = await fetchWithAuth(`/api/characters/${characterId}/like`, {
        method: character.isLiked ? 'DELETE' : 'POST'
      })

      if (response.ok) {
        const data = await response.json()
        
        // Update local state with the new count from server
        setCharacters(prev => prev.map(char => 
          char.id === characterId 
            ? { 
                ...char, 
                isLiked: !char.isLiked,
                _count: {
                  ...char._count,
                  likes: data.likesCount || (char._count?.likes || 0) + (char.isLiked ? -1 : 1)
                }
              }
            : char
        ))
      } else {
        console.error('Like request failed:', response.status, response.statusText)
      }
    } catch (error) {
      console.error('Failed to toggle like:', error)
    }
  }

  const handleLoginSuccess = () => {
    setShowLoginPrompt(false)
    if (pendingAction) {
      pendingAction()
      setPendingAction(null)
    }
  }

  const categories = [
    { id: 'all', label: '全部' },
    { id: 'new', label: '最新' },
    { id: 'hot', label: '热门' },
    { id: 'female', label: '女性' },
    { id: 'male', label: '男性' },
    { id: 'anime', label: '动漫' },
    { id: 'realistic', label: '写实' },
  ]

  useEffect(() => {
    fetchCharacters()
  }, [])

  // Fallback: Set loading to false after 3 seconds regardless
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false)
    }, 3000)
    return () => clearTimeout(timer)
  }, [])

  const fetchCharacters = async () => {
    try {
      const response = await fetch('/api/characters')
      
      if (response.ok) {
        const data = await response.json()
        setCharacters(data)
      } else {
        console.error('Failed to fetch characters:', response.status, response.statusText)
      }
    } catch (error) {
      console.error('Failed to fetch characters:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredCharacters = characters.filter(character => {
    const matchesSearch = character.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         character.description?.toLowerCase().includes(searchQuery.toLowerCase())
    
    // Parse categories from JSON string to array
    let categoriesArray = []
    try {
      categoriesArray = character.categories ? JSON.parse(character.categories) : []
    } catch (error) {
      console.error('Error parsing categories:', error)
    }
    
    const matchesCategory = selectedCategory === 'all' || 
                          categoriesArray.includes(selectedCategory)
    return matchesSearch && matchesCategory
  })

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <h1 className="text-xl font-bold">聊天AI</h1>
              <div className="hidden md:flex space-x-6">
                <a href="/" className="text-foreground hover:text-primary transition-colors font-medium">首页</a>
                <a href="/recent-chats" className="text-muted-foreground hover:text-primary transition-colors">最近聊天</a>
                <a href="/my-characters" className="text-muted-foreground hover:text-primary transition-colors">我的角色</a>
                <a href="/my-likes" className="text-muted-foreground hover:text-primary transition-colors">我的喜欢</a>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <input
                  type="text"
                  placeholder="搜索角色..."
                  className="pl-10 pr-4 py-2 rounded-md border border-input bg-background text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button size="sm" className="bg-pink-500 hover:bg-pink-600" onClick={handleCreateClick}>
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
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">免费AI角色扮演社区</h1>
          <p className="text-muted-foreground">每日20次免费对话</p>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
              className={selectedCategory === category.id ? "bg-pink-500 hover:bg-pink-600" : ""}
            >
              {category.label}
            </Button>
          ))}
        </div>

        {/* Character Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4">
                  <div className="w-full h-48 bg-muted rounded-lg mb-4"></div>
                  <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCharacters.map((character) => (
              <Card key={character.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="relative mb-4">
                    <Avatar className="w-full h-48 rounded-lg">
                      <AvatarImage src={character.avatar} alt={character.name} />
                      <AvatarFallback className="text-2xl rounded-lg">
                        {character.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <Button
                      size="sm"
                      variant="ghost"
                      className={`absolute top-2 right-2 p-2 h-8 w-8 rounded-full bg-background/80 hover:bg-background transition-all duration-200 ${
                        character.isLiked ? 'text-pink-500 hover:text-pink-600 scale-110' : 'text-muted-foreground hover:text-pink-500 hover:scale-110'
                      }`}
                      onClick={(e) => handleLikeClick(character.id, e)}
                    >
                      <Heart className={`h-4 w-4 transition-all duration-200 ${character.isLiked ? 'fill-current scale-110' : ''}`} />
                    </Button>
                  </div>
                  <h3 className="font-semibold text-lg mb-1">{character.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">作者：{character.creator?.name || '匿名'}</p>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {character.description}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Heart className="h-4 w-4 text-pink-500" />
                      {character._count?.likes || 0}
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageCircle className="h-4 w-4" />
                      {character._count?.chats || 0}
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Button className="w-full bg-pink-500 hover:bg-pink-600" onClick={() => handleChatClick(character.id)}>
                    聊天
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        {filteredCharacters.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">没有找到角色，请尝试调整搜索或筛选条件。</p>
          </div>
        )}
      </div>

      {/* Login Prompt Modal */}
      {showLoginPrompt && (
        <LoginPrompt 
          message="请先登录以执行此操作"
          redirectPath={pendingAction ? 
            (pendingAction.toString().includes('/create') ? '/create' : 
             pendingAction.toString().includes('/chat/') ? '/chat/' : '/') 
            : undefined
          }
        />
      )}
    </div>
  )
}