'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Send, ArrowLeft, Crown, Volume2, VolumeX } from 'lucide-react'
import { SpeechRecognition } from '@/components/SpeechRecognition'
import { TextToSpeech } from '@/components/TextToSpeech'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'

interface Message {
  id: string
  content: string
  role: 'USER' | 'ASSISTANT'
  createdAt: string
}

interface Character {
  id: string
  name: string
  description?: string
  avatar?: string
  voice?: 'FEMALE_GENTLE' | 'FEMALE_BRIGHT' | 'FEMALE_MATURE' | 'MALE_DEEP' | 'MALE_WARM' | 'MALE_YOUNG' | 'CHILD_CUTE' | 'ELDERLY_WARM' | 'NEUTRAL_CALM' | 'ANIME_STYLE'
}

export default function ChatPage() {
  const params = useParams()
  const router = useRouter()
  const characterId = params.id as string
  const { isAuthenticated, isInitialized, user } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [character, setCharacter] = useState<Character | null>(null)
  const [isMuted, setIsMuted] = useState(false)
  const [authError, setAuthError] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Redirect to login if not authenticated and initialization is complete
  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      console.log('ChatPage: User not authenticated, showing login prompt...')
      setAuthError(true)
    }
  }, [isAuthenticated, isInitialized, router])

  useEffect(() => {
    if (characterId && isInitialized && isAuthenticated && !authError) {
      fetchCharacter()
      fetchMessages()
    }
  }, [characterId, isInitialized, isAuthenticated, authError])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const fetchCharacter = async () => {
    try {
      const response = await fetchWithAuth(`/api/characters/${characterId}`)
      if (response.ok) {
        const data = await response.json()
        setCharacter(data)
      } else if (response.status === 401) {
        console.log('ChatPage: Authentication failed, showing login prompt...')
        setAuthError(true)
      } else {
        console.error('Failed to fetch character:', response.status, response.statusText)
      }
    } catch (error) {
      console.error('Failed to fetch character:', error)
    }
  }

  const fetchMessages = async () => {
    try {
      const response = await fetchWithAuth(`/api/chat-messages/${characterId}/messages`)
      if (response.ok) {
        const data = await response.json()
        setMessages(data)
      } else if (response.status === 401) {
        console.log('ChatPage: Authentication failed, showing login prompt...')
        setAuthError(true)
      } else {
        console.error('Failed to fetch messages:', response.status, response.statusText)
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error)
    }
  }

  const sendMessage = async (messageText?: string, userMessageId?: string) => {
    const text = messageText || inputMessage
    if (!text.trim()) return

    // 如果不是语音消息，添加用户消息到界面
    if (!userMessageId) {
      const userMessage: Message = {
        id: Date.now().toString(),
        content: text,
        role: 'USER',
        createdAt: new Date().toISOString()
      }

      setMessages(prev => [...prev, userMessage])
      setInputMessage('')
    }

    setLoading(true)

    try {
      const response = await fetchWithAuth(`/api/chat-messages/${characterId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ content: text })
      })

      if (response.ok) {
        const data = await response.json()
        setMessages(prev => [...prev, data])
      } else if (response.status === 401) {
        console.log('ChatPage: Authentication failed, showing login prompt...')
        setAuthError(true)
        // 如果发送失败，移除用户消息
        if (userMessageId) {
          setMessages(prev => prev.filter(msg => msg.id !== userMessageId))
        }
      } else {
        console.error('AI响应失败:', response.status, response.statusText)
        const errorText = await response.text()
        console.error('错误详情:', errorText)
        
        // 如果发送失败，移除用户消息
        if (userMessageId) {
          setMessages(prev => prev.filter(msg => msg.id !== userMessageId))
        }
        
        throw new Error('消息发送失败')
      }
    } catch (error) {
      console.error('发送消息失败:', error)
      
      // 如果发送失败，移除用户消息
      if (userMessageId) {
        setMessages(prev => prev.filter(msg => msg.id !== userMessageId))
      }
      
      alert('消息发送失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  // 处理语音识别完成
  const handleSpeechResult = async (text: string) => {
    console.log('聊天页面收到语音识别结果:', text)
    
    // 添加语音消息
    const userMessage: Message = {
      id: Date.now().toString(),
      content: text + ' 🎤',
      role: 'USER',
      createdAt: new Date().toISOString()
    }
    
    console.log('添加用户消息到聊天:', userMessage)
    setMessages(prev => [...prev, userMessage])
    
    console.log('发送语音消息到AI...')
    await sendMessage(text, userMessage.id)
  }

  // 处理语音识别错误
  const handleSpeechError = (error: string) => {
    console.error('聊天页面语音识别错误:', error)
    alert(error)
  }

  const toggleMute = () => {
    setIsMuted(!isMuted)
  }

  const handleLogin = () => {
    sessionStorage.setItem('redirect-after-login', `/chat/${characterId}`)
    router.push('/login')
  }

  const handleRegister = () => {
    sessionStorage.setItem('redirect-after-login', `/chat/${characterId}`)
    router.push('/register')
  }

  // Show login prompt if user is not authenticated
  if (authError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">需要登录</h2>
            <p className="text-muted-foreground mb-6">
              请先登录以开始与AI角色对话
            </p>
          </div>
          
          <div className="space-y-4">
            <Button 
              onClick={handleLogin} 
              className="w-full bg-pink-500 hover:bg-pink-600"
            >
              登录
            </Button>
            <Button 
              onClick={handleRegister} 
              variant="outline" 
              className="w-full"
            >
              注册新账户
            </Button>
            <Button 
              onClick={() => router.push('/')} 
              variant="ghost" 
              className="w-full"
            >
              返回首页
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="border-b p-4">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={() => window.history.back()}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={character?.avatar} alt={character?.name} />
                <AvatarFallback>
                  {character?.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="font-semibold">{character?.name}</h2>
                <p className="text-sm text-muted-foreground">在线</p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">20</span>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={toggleMute}
              className={isMuted ? "text-destructive" : ""}
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>
            <Button size="sm" variant="outline">
              <Crown className="h-4 w-4 mr-1" />
              升级
            </Button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">开始与 {character?.name} 对话吧</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'USER' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[70%] rounded-lg p-3 ${
                  message.role === 'USER'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                }`}
              >
                <p className="text-sm">{message.content}</p>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-xs opacity-70">
                    {new Date(message.createdAt).toLocaleTimeString()}
                  </p>
                  {message.role === 'ASSISTANT' && (
                    <TextToSpeech
                      text={message.content}
                      voice={character?.voice}
                      language="zh-CN"
                      onError={(error) => console.error('语音播放错误:', error)}
                    />
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-muted rounded-lg p-3">
              <p className="text-sm">正在输入...</p>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-b p-4">
        <div className="container mx-auto flex items-center space-x-2">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="输入消息..."
            className="flex-1"
            disabled={loading}
          />
          
          {/* 语音识别组件 */}
          <div className="flex flex-col items-end">
            <SpeechRecognition
              onSpeechResult={handleSpeechResult}
              onError={handleSpeechError}
              disabled={loading}
            />
          </div>
          
          <Button 
            onClick={sendMessage} 
            disabled={!inputMessage.trim() || loading}
            className="bg-pink-500 hover:bg-pink-600"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}