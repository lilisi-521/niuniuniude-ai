'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ArrowLeft, Upload } from 'lucide-react'

interface Character {
  id: string
  name: string
  description?: string
  avatar?: string
}

export default function CreateCharacterPage() {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    firstMessage: '',
    categories: [] as string[],
    visibility: 'PUBLIC' as 'PUBLIC' | 'PRIVATE',
    gender: '' as 'MALE' | 'FEMALE' | 'OTHER' | '',
    sfw: true,
    avatar: ''
  })
  const [previewCharacter, setPreviewCharacter] = useState<Character | null>(null)
  const [loading, setLoading] = useState(false)

  const categoryOptions = [
    'Anime', 'Realistic', 'Fantasy', 'Sci-Fi', 'Romance', 'Adventure', 
    'Mystery', 'Horror', 'Comedy', 'Drama', 'Action', 'Historical'
  ]

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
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
    setLoading(true)

    try {
      const response = await fetch('/api/characters', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          creatorId: 'cmfz9qsvt0000tyvmjqju8dci' // Use the actual user ID from database
        })
      })

      if (response.ok) {
        const character = await response.json()
        setPreviewCharacter(character)
        // Reset form
        setFormData({
          name: '',
          description: '',
          firstMessage: '',
          categories: [],
          visibility: 'PUBLIC',
          gender: '',
          sfw: true,
          avatar: ''
        })
      }
    } catch (error) {
      console.error('Failed to create character:', error)
    } finally {
      setLoading(false)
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
            <Button variant="ghost" size="sm">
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
                  <Label htmlFor="description">角色描述 *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="描述你角色的个性、背景和特点"
                    rows={4}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="firstMessage">第一条消息 *</Label>
                  <Textarea
                    id="firstMessage"
                    value={formData.firstMessage}
                    onChange={(e) => handleInputChange('firstMessage', e.target.value)}
                    placeholder="你的角色应该先说什么？"
                    rows={2}
                    required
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
                  disabled={loading || !formData.name || !formData.description || !formData.firstMessage}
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
                  <Avatar className="w-32 h-32 mx-auto mb-4">
                    <AvatarImage src={formData.avatar} alt={formData.name} />
                    <AvatarFallback className="text-2xl">
                      {formData.name?.charAt(0) || '?'}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="text-lg font-semibold">
                    {formData.name || '角色名称'}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {formData.gender || '未指定性别'}
                  </p>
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