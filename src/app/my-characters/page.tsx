'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Heart, MessageCircle, Edit, Trash2, Plus, Lock, Volume2 } from 'lucide-react'
import { UserAvatar, AuthButtons } from '@/components/auth/UserAvatar'
import { useAuth } from '@/contexts/AuthContext'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

interface Character {
  id: string
  name: string
  description?: string
  avatar?: string
  categories?: string
  visibility: 'PUBLIC' | 'PRIVATE'
  gender?: string
  sfw: boolean
  voice?: 'FEMALE_GENTLE' | 'FEMALE_BRIGHT' | 'FEMALE_MATURE' | 'MALE_DEEP' | 'MALE_WARM' | 'MALE_YOUNG' | 'CHILD_CUTE' | 'ELDERLY_WARM' | 'NEUTRAL_CALM' | 'ANIME_STYLE'
  _count?: {
    likes: number
    chats: number
  }
  isLiked?: boolean
}

export default function MyCharactersPage() {
  const router = useRouter()
  const [characters, setCharacters] = useState<Character[]>([])
  const [loading, setLoading] = useState(true)
  const { isAuthenticated, isInitialized } = useAuth()

  // Redirect to login if not authenticated and initialization is complete
  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      console.log('MyCharactersPage: User not authenticated, redirecting to login...')
      router.push('/login')
    }
  }, [isAuthenticated, isInitialized, router])

  const voiceOptions = [
    { value: 'FEMALE_GENTLE', label: '温柔女声' },
    { value: 'FEMALE_BRIGHT', label: '明亮女声' },
    { value: 'FEMALE_MATURE', label: '成熟女声' },
    { value: 'MALE_DEEP', label: '深沉男声' },
    { value: 'MALE_WARM', label: '温暖男声' },
    { value: 'MALE_YOUNG', label: '青年男声' },
    { value: 'CHILD_CUTE', label: '可爱童声' },
    { value: 'ELDERLY_WARM', label: '温暖老人声' },
    { value: 'NEUTRAL_CALM', label: '中性平静声' },
    { value: 'ANIME_STYLE', label: '动漫风格声' }
  ]

  const previewVoice = async (voice: string, characterName: string) => {
    try {
      const response = await fetchWithAuth('/api/text-to-speech', {
        method: 'POST',
        body: JSON.stringify({ 
          text: `你好，我是${characterName}，很高兴与你交流！`,
          voice: voice,
          language: 'zh-CN'
        })
      })

      if (response.ok) {
        const data = await response.json()
        const audio = new Audio(data.audio_url)
        audio.play()
      }
    } catch (error) {
      console.error('Failed to preview voice:', error)
    }
  }

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      fetchMyCharacters()
    }
  }, [isInitialized, isAuthenticated])

  const fetchMyCharacters = async () => {
    try {
      const response = await fetchWithAuth('/api/my-characters')
      if (response.ok) {
        const data = await response.json()
        setCharacters(data)
      }
    } catch (error) {
      console.error('Failed to fetch characters:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleLike = async (characterId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    
    try {
      const character = characters.find(c => c.id === characterId)
      if (!character) return

      const response = await fetchWithAuth(`/api/characters/${characterId}/like`, {
        method: character.isLiked ? 'DELETE' : 'POST'
      })

      if (response.ok) {
        setCharacters(prev => prev.map(char => 
          char.id === characterId 
            ? { 
                ...char, 
                isLiked: !char.isLiked,
                _count: {
                  ...char._count,
                  likes: (char._count?.likes || 0) + (char.isLiked ? -1 : 1)
                }
              }
            : char
        ))
      }
    } catch (error) {
      console.error('Failed to toggle like:', error)
    }
  }

  const deleteCharacter = async (characterId: string) => {
    if (!confirm('Are you sure you want to delete this character?')) return

    try {
      const response = await fetchWithAuth(`/api/characters/${characterId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setCharacters(prev => prev.filter(char => char.id !== characterId))
      }
    } catch (error) {
      console.error('Failed to delete character:', error)
    }
  }

  const getCategories = (categoriesString?: string) => {
    if (!categoriesString) return []
    try {
      return JSON.parse(categoriesString)
    } catch {
      return []
    }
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
                <a href="/recent-chats" className="text-muted-foreground hover:text-primary transition-colors">最近聊天</a>
                <a href="/my-characters" className="text-foreground hover:text-primary transition-colors font-medium">我的角色</a>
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
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">我的角色</h1>
          <p className="text-muted-foreground">管理你创建的AI角色</p>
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
        ) : characters.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {characters.map((character) => (
              <Card key={character.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="relative mb-4">
                    <Avatar className="w-full h-48 rounded-lg">
                      <AvatarImage src={character.avatar} alt={character.name} />
                      <AvatarFallback className="text-2xl rounded-lg">
                        {character.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute top-2 right-2 flex space-x-1">
                      {character.visibility === 'PRIVATE' && (
                        <div className="p-2 h-8 w-8 rounded-full bg-background/80 flex items-center justify-center">
                          <Lock className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className={`p-2 h-8 w-8 rounded-full bg-background/80 hover:bg-background transition-all duration-200 ${
                          character.isLiked ? 'text-pink-500 hover:text-pink-600 scale-110' : 'text-muted-foreground hover:text-pink-500 hover:scale-110'
                        }`}
                        onClick={(e) => toggleLike(character.id, e)}
                      >
                        <Heart className={`h-4 w-4 transition-all duration-200 ${character.isLiked ? 'fill-current scale-110' : ''}`} />
                      </Button>
                      <Badge variant={character.visibility === 'PUBLIC' ? 'default' : 'secondary'}>
                        {character.visibility === 'PUBLIC' ? '公开' : '私密'}
                      </Badge>
                      {!character.sfw && (
                        <Badge variant="destructive">成人</Badge>
                      )}
                    </div>
                  </div>
                  <h3 className="font-semibold text-lg mb-1">{character.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {character.gender} • {character.sfw ? '安全' : '成人'}
                  </p>
                  {character.voice && (
                    <div className="flex items-center space-x-2 mb-2">
                      <Volume2 className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {voiceOptions.find(v => v.value === character.voice)?.label}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-5 w-5 p-0"
                        onClick={() => previewVoice(character.voice!, character.name)}
                      >
                        <Volume2 className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {character.description}
                  </p>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {getCategories(character.categories).map((category: string) => (
                      <Badge key={category} variant="outline" className="text-xs">
                        {category}
                      </Badge>
                    ))}
                  </div>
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
                <CardFooter className="p-4 pt-0 flex space-x-2">
                  <Button className="flex-1 bg-pink-500 hover:bg-pink-600" onClick={() => router.push(`/chat/${character.id}`)}>
                    聊天
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => router.push(`/edit/${character.id}`)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => deleteCharacter(character.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">你还没有创建任何角色。</p>
            <Button className="bg-pink-500 hover:bg-pink-600">
              <Plus className="h-4 w-4 mr-2" />
              创建你的第一个角色
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}