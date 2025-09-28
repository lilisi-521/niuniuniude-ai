'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ArrowLeft, Upload, Check, Volume2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { getUserHeaders } from '@/lib/auth'
import { useAuth } from '@/contexts/AuthContext'

interface Character {
  id: string
  name: string
  description?: string
  avatar?: string
}

export default function CreateCharacterPage() {
  const router = useRouter()
  const { toast } = useToast()
  const { user, isAuthenticated, isInitialized } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    firstMessage: '',
    categories: [] as string[],
    visibility: 'PUBLIC' as 'PUBLIC' | 'PRIVATE',
    gender: '' as 'MALE' | 'FEMALE' | 'OTHER' | '',
    sfw: true,
    voice: 'FEMALE_GENTLE' as 'FEMALE_GENTLE' | 'FEMALE_BRIGHT' | 'FEMALE_MATURE' | 'MALE_DEEP' | 'MALE_WARM' | 'MALE_YOUNG' | 'CHILD_CUTE' | 'ELDERLY_WARM' | 'NEUTRAL_CALM' | 'ANIME_STYLE',
    avatar: ''
  })
  const [previewCharacter, setPreviewCharacter] = useState<Character | null>(null)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)

  // Redirect to login if not authenticated and initialization is complete
  useEffect(() => {
    if (isInitialized && !isAuthenticated && !user) {
      console.log('CreateCharacterPage: User not authenticated, redirecting to login...')
      router.push('/login')
    }
  }, [isAuthenticated, user, isInitialized, router])

  const categoryOptions = [
    'Anime', 'Realistic', 'Fantasy', 'Sci-Fi', 'Romance', 'Adventure', 
    'Mystery', 'Horror', 'Comedy', 'Drama', 'Action', 'Historical'
  ]

  const voiceOptions = [
    { value: 'FEMALE_GENTLE', label: '温柔女声', description: '温柔体贴的女声' },
    { value: 'FEMALE_BRIGHT', label: '明亮女声', description: '活泼明亮的女声' },
    { value: 'FEMALE_MATURE', label: '成熟女声', description: '成熟稳重的女声' },
    { value: 'MALE_DEEP', label: '深沉男声', description: '低沉磁性的男声' },
    { value: 'MALE_WARM', label: '温暖男声', description: '温暖亲切的男声' },
    { value: 'MALE_YOUNG', label: '青年男声', description: '年轻活力的男声' },
    { value: 'CHILD_CUTE', label: '可爱童声', description: '天真可爱的童声' },
    { value: 'ELDERLY_WARM', label: '温暖老人声', description: '慈祥温暖的老人声' },
    { value: 'NEUTRAL_CALM', label: '中性平静声', description: '中性平和的声音' },
    { value: 'ANIME_STYLE', label: '动漫风格声', description: '动漫风格的声音' }
  ]

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const previewVoice = async (voice: string) => {
    try {
      const response = await fetch('/api/text-to-speech', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          text: '你好，我是你的AI伙伴，很高兴认识你！',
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
      toast({
        title: "预览失败",
        description: "音色预览失败，请重试。",
        variant: "destructive",
      })
    }
  }

  const handleCategoryToggle = (category: string) => {
    setFormData(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Check if user is authenticated
    if (!isAuthenticated || !user) {
      toast({
        title: "请先登录",
        description: "您需要先登录才能创建角色。",
        variant: "destructive",
      })
      router.push('/login')
      return
    }
    
    setLoading(true)

    try {
      const response = await fetch('/api/characters', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getUserHeaders()
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        const character = await response.json()
        setPreviewCharacter(character)
        
        // Show success toast
        toast({
          title: "角色创建成功！",
          description: `角色 "${character.name}" 已成功创建。`,
        })
        
        // Reset form
        setFormData({
          name: '',
          description: '',
          firstMessage: '',
          categories: [],
          visibility: 'PUBLIC',
          gender: '',
          sfw: true,
          voice: 'FEMALE_GENTLE',
          avatar: ''
        })
        
        // Redirect to my-characters page after a short delay
        setTimeout(() => {
          router.push('/my-characters')
        }, 1500)
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to create character')
      }
    } catch (error) {
      console.error('Failed to create character:', error)
      toast({
        title: "创建失败",
        description: error instanceof Error ? error.message : "角色创建失败，请重试。",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      if (response.ok) {
        const data = await response.json()
        setFormData(prev => ({
          ...prev,
          avatar: data.url
        }))
      } else {
        throw new Error('Failed to upload image')
      }
    } catch (error) {
      console.error('Failed to upload image:', error)
      toast({
        title: "上传失败",
        description: "图片上传失败，请重试。",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }

  const generateAvatar = async () => {
    try {
      // Generate a placeholder avatar URL
      const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&background=random`
      setFormData(prev => ({
        ...prev,
        avatar: avatarUrl
      }))
    } catch (error) {
      console.error('Failed to generate avatar:', error)
    }
  }

  useEffect(() => {
    if (formData.name) {
      generateAvatar()
    }
  }, [formData.name])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b p-4">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-xl font-bold">创建AI角色</h1>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">20</span>
            <Button size="sm" variant="outline">
              升级
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel - Character Creation */}
          <Card>
            <CardHeader>
              <CardTitle>角色详情</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="name">角色名称 *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="输入角色名称"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">角色描述</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="描述你角色的个性、背景和特点"
                    rows={4}
                  />
                </div>

                <div>
                  <Label htmlFor="firstMessage">第一条消息</Label>
                  <Textarea
                    id="firstMessage"
                    value={formData.firstMessage}
                    onChange={(e) => handleInputChange('firstMessage', e.target.value)}
                    placeholder="你的角色应该先说什么？"
                    rows={2}
                  />
                </div>

                <div>
                  <Label>分类 *</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {categoryOptions.map((category) => (
                      <Button
                        key={category}
                        type="button"
                        variant={formData.categories.includes(category) ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleCategoryToggle(category)}
                        className={formData.categories.includes(category) ? "bg-pink-500 hover:bg-pink-600" : ""}
                      >
                        {category}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="visibility">可见性</Label>
                    <Select value={formData.visibility} onValueChange={(value) => handleInputChange('visibility', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PUBLIC">公开</SelectItem>
                        <SelectItem value="PRIVATE">私密</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="gender">性别</Label>
                    <Select value={formData.gender} onValueChange={(value) => handleInputChange('gender', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="选择性别" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MALE">男性</SelectItem>
                        <SelectItem value="FEMALE">女性</SelectItem>
                        <SelectItem value="OTHER">其他</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="voice">音色 *</Label>
                  <Select value={formData.voice} onValueChange={(value) => handleInputChange('voice', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="选择音色" />
                    </SelectTrigger>
                    <SelectContent>
                      {voiceOptions.map((voice) => (
                        <SelectItem key={voice.value} value={voice.value}>
                          <div className="flex items-center justify-between w-full">
                            <span>{voice.label}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="ml-2 h-6 w-6 p-0"
                              onClick={(e) => {
                                e.preventDefault()
                                e.stopPropagation()
                                previewVoice(voice.value)
                              }}
                            >
                              <Volume2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground mt-1">
                    {voiceOptions.find(v => v.value === formData.voice)?.description}
                  </p>
                </div>

                <div className="flex items-center space-x-4">
                  <Button
                    type="button"
                    variant={formData.sfw ? "default" : "outline"}
                    onClick={() => handleInputChange('sfw', true)}
                    className={formData.sfw ? "bg-pink-500 hover:bg-pink-600" : ""}
                  >
                    SFW
                  </Button>
                  <Button
                    type="button"
                    variant={!formData.sfw ? "default" : "outline"}
                    onClick={() => handleInputChange('sfw', false)}
                    className={!formData.sfw ? "bg-pink-500 hover:bg-pink-600" : ""}
                  >
                    NSFW
                  </Button>
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-pink-500 hover:bg-pink-600"
                  disabled={loading || !formData.name || formData.categories.length === 0}
                >
                  {loading ? '创建中...' : '创建角色'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Right Panel - Preview */}
          <Card>
            <CardHeader>
              <CardTitle>预览</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center">
                  <div className="relative inline-block">
                    <Avatar className="w-32 h-32 mx-auto mb-4">
                      <AvatarImage src={formData.avatar} alt={formData.name} />
                      <AvatarFallback className="text-2xl">
                        {formData.name?.charAt(0) || '?'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute bottom-2 right-2">
                      <label htmlFor="avatar-upload" className="cursor-pointer">
                        <div className="p-2 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition-colors">
                          {uploading ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          ) : (
                            <Upload className="h-4 w-4" />
                          )}
                        </div>
                      </label>
                      <input
                        id="avatar-upload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                        disabled={uploading}
                      />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold">
                    {formData.name || '角色名称'}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {formData.gender || '未指定性别'} • {voiceOptions.find(v => v.value === formData.voice)?.label}
                  </p>
                </div>

                <div>
                  <h4 className="font-medium mb-2">音色</h4>
                  <div className="bg-muted p-3 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">
                          {voiceOptions.find(v => v.value === formData.voice)?.label}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {voiceOptions.find(v => v.value === formData.voice)?.description}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => previewVoice(formData.voice)}
                        disabled={!formData.name}
                      >
                        <Volume2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">描述</h4>
                  <p className="text-sm text-muted-foreground">
                    {formData.description || '角色描述将显示在这里...'}
                  </p>
                </div>

                <div>
                  <h4 className="font-medium mb-2">第一条消息</h4>
                  <div className="bg-muted p-3 rounded-lg">
                    <p className="text-sm">
                      {formData.firstMessage || '第一条消息将显示在这里...'}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">分类</h4>
                  <div className="flex flex-wrap gap-1">
                    {formData.categories.length > 0 ? (
                      formData.categories.map((category) => (
                        <span key={category} className="bg-pink-100 text-pink-800 text-xs px-2 py-1 rounded">
                          {category}
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">未选择分类</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <span className="text-sm text-muted-foreground">20</span>
                  <Button size="sm" variant="outline">
                    升级
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}