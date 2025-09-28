'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Volume2, VolumeX, Loader2 } from 'lucide-react'

// Web Speech API TypeScript definitions
declare global {
  interface Window {
    speechSynthesis: SpeechSynthesis
    SpeechSynthesisUtterance: any
  }
}

interface TextToSpeechProps {
  text: string
  voice?: string
  language?: string
  autoPlay?: boolean
  onPlay?: () => void
  onPause?: () => void
  onEnd?: () => void
  onError?: (error: string) => void
}

export function TextToSpeech({ 
  text, 
  voice = 'FEMALE_GENTLE', 
  language = 'zh-CN',
  autoPlay = false,
  onPlay,
  onPause,
  onEnd,
  onError 
}: TextToSpeechProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  // 确保只在客户端运行
  useEffect(() => {
    setIsClient(true)
    
    // 检查浏览器是否支持语音合成
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsSupported(true)
      
      // 清理之前的语音
      return () => {
        if (window.speechSynthesis) {
          window.speechSynthesis.cancel()
        }
      }
    }
  }, [])

  // 获取语音配置
  const getVoiceConfig = () => {
    const voiceConfigs = {
      FEMALE_GENTLE: { voice: 'female', pitch: 1.0, rate: 0.9 },
      FEMALE_BRIGHT: { voice: 'female', pitch: 1.2, rate: 1.1 },
      FEMALE_MATURE: { voice: 'female', pitch: 0.8, rate: 0.8 },
      MALE_DEEP: { voice: 'male', pitch: 0.7, rate: 0.8 },
      MALE_WARM: { voice: 'male', pitch: 0.9, rate: 0.9 },
      MALE_YOUNG: { voice: 'male', pitch: 1.1, rate: 1.0 },
      CHILD_CUTE: { voice: 'child', pitch: 1.3, rate: 1.0 },
      ELDERLY_WARM: { voice: 'elderly', pitch: 0.6, rate: 0.7 },
      NEUTRAL_CALM: { voice: 'neutral', pitch: 1.0, rate: 0.8 },
      ANIME_STYLE: { voice: 'anime', pitch: 1.4, rate: 1.2 }
    }

    return voiceConfigs[voice as keyof typeof voiceConfigs] || voiceConfigs.FEMALE_GENTLE
  }

  // 播放语音
  const playSpeech = () => {
    if (!isClient || !isSupported || !text.trim()) {
      onError?.('浏览器不支持语音合成功能')
      return
    }

    try {
      // 停止当前正在播放的语音
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel()
      }

      const config = getVoiceConfig()
      
      // 创建语音合成对象
      const utterance = new SpeechSynthesisUtterance(text)
      utteranceRef.current = utterance

      // 设置语音参数
      utterance.lang = language
      utterance.pitch = config.pitch
      utterance.rate = config.rate
      utterance.volume = 1.0

      // 尝试选择合适的语音
      const voices = window.speechSynthesis.getVoices()
      const chineseVoice = voices.find(v => v.lang.includes('zh'))
      if (chineseVoice) {
        utterance.voice = chineseVoice
      }

      // 设置事件监听器
      utterance.onstart = () => {
        setIsPlaying(true)
        onPlay?.()
      }

      utterance.onend = () => {
        setIsPlaying(false)
        onEnd?.()
      }

      utterance.onerror = (event: any) => {
        console.error('Speech synthesis error:', event)
        setIsPlaying(false)
        onError?.(`语音播放失败: ${event.error}`)
      }

      // 开始播放
      window.speechSynthesis.speak(utterance)

    } catch (error: any) {
      console.error('Failed to play speech:', error)
      onError?.(`语音播放失败: ${error.message}`)
    }
  }

  // 停止播放
  const stopSpeech = () => {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel()
      setIsPlaying(false)
      onPause?.()
    }
  }

  // 处理点击事件
  const handleClick = () => {
    if (isPlaying) {
      stopSpeech()
    } else {
      playSpeech()
    }
  }

  // 自动播放
  useEffect(() => {
    if (autoPlay && isClient && isSupported && text.trim()) {
      // 延迟一点时间确保语音列表已加载
      const timer = setTimeout(() => {
        playSpeech()
      }, 100)
      
      return () => clearTimeout(timer)
    }
  }, [autoPlay, isClient, isSupported, text])

  // 如果不是客户端，显示加载状态
  if (!isClient) {
    return (
      <Button variant="ghost" size="sm" disabled>
        <Volume2 className="h-4 w-4" />
      </Button>
    )
  }

  // 如果浏览器不支持语音合成，显示禁用状态
  if (!isSupported) {
    return (
      <Button variant="ghost" size="sm" disabled title="浏览器不支持语音合成">
        <VolumeX className="h-4 w-4" />
      </Button>
    )
  }

  return (
    <Button
      onClick={handleClick}
      disabled={isLoading || !text.trim()}
      variant="ghost"
      size="sm"
      className={`
        ${isPlaying ? "text-primary" : ""}
        ${isLoading ? "opacity-50 cursor-not-allowed" : ""}
      `}
      title={isPlaying ? "停止播放" : "播放语音"}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isPlaying ? (
        <Volume2 className="h-4 w-4 animate-pulse" />
      ) : (
        <Volume2 className="h-4 w-4" />
      )}
    </Button>
  )
}