'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Mic, Square, Loader2 } from 'lucide-react'

// Web Speech API TypeScript definitions
declare global {
  interface Window {
    SpeechRecognition: any
    webkitSpeechRecognition: any
  }
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number
  results: SpeechRecognitionResultList
}

interface SpeechRecognitionResultList {
  length: number
  item(index: number): SpeechRecognitionResult
  [index: number]: SpeechRecognitionResult
}

interface SpeechRecognitionResult {
  length: number
  item(index: number): SpeechRecognitionAlternative
  [index: number]: SpeechRecognitionAlternative
  isFinal: boolean
}

interface SpeechRecognitionAlternative {
  transcript: string
  confidence: number
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string
  message: string
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  abort(): void
  onstart: ((this: SpeechRecognition, ev: Event) => any) | null
  onend: ((this: SpeechRecognition, ev: Event) => any) | null
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => any) | null
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null
}

interface SpeechRecognitionProps {
  onSpeechResult: (text: string) => void
  onError?: (error: string) => void
  disabled?: boolean
}

export function SpeechRecognition({ onSpeechResult, onError, disabled = false }: SpeechRecognitionProps) {
  const [isListening, setIsListening] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  // 确保只在客户端运行
  useEffect(() => {
    setIsClient(true)
    return () => {
      resetRecognition()
    }
  }, [])

  // 检查浏览器是否支持语音识别
  const isSpeechRecognitionSupported = () => {
    if (!isClient) return false
    return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window
  }

  // 初始化语音识别
  const initSpeechRecognition = () => {
    if (!isClient || !isSpeechRecognitionSupported()) {
      onError?.('您的浏览器不支持语音识别功能，请使用Chrome或Edge浏览器')
      return false
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = 'zh-CN'

    recognition.onstart = () => {
      console.log('语音识别开始')
      setIsListening(true)
    }

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const result = event.results[0]
      const transcript = result[0].transcript.trim()
      
      console.log('语音识别结果:', transcript)
      
      if (result.isFinal) {
        // 最终结果
        if (transcript) {
          handleFinalResult(transcript)
        }
      }
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('语音识别错误:', event.error)
      
      let errorMessage = '语音识别失败'
      switch (event.error) {
        case 'no-speech':
          errorMessage = '没有检测到语音，请重试'
          break
        case 'audio-capture':
          errorMessage = '无法捕获音频，请检查麦克风设备'
          break
        case 'not-allowed':
          errorMessage = '麦克风权限被拒绝，请在浏览器设置中允许使用麦克风'
          break
        case 'network':
          errorMessage = '网络错误，请检查网络连接'
          break
        default:
          errorMessage = `语音识别错误: ${event.error}`
      }
      
      onError?.(errorMessage)
      resetRecognition()
    }

    recognition.onend = () => {
      console.log('语音识别结束')
      if (isListening) {
        // 如果还在监听状态，可能是意外结束，重新开始
        setTimeout(() => {
          if (isListening) {
            recognition.start()
          }
        }, 100)
      }
    }

    recognitionRef.current = recognition
    return true
  }

  // 处理最终识别结果
  const handleFinalResult = (text: string) => {
    console.log('最终识别结果:', text)
    
    // 清除之前的超时
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    
    // 设置短暂延迟后再处理结果，确保用户说完话
    timeoutRef.current = setTimeout(() => {
      setIsProcessing(true)
      setIsListening(false)
      
      console.log('发送识别结果到父组件:', text)
      
      // 将结果传递给父组件
      onSpeechResult(text)
      
      // 重置状态
      setTimeout(() => {
        setIsProcessing(false)
        resetRecognition()
      }, 500)
    }, 500)
  }

  // 重置语音识别
  const resetRecognition = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch (e) {
        // 忽略停止错误
      }
    }
    
    setIsListening(false)
  }

  // 开始语音识别
  const startListening = () => {
    if (isListening || isProcessing || !isClient) return

    try {
      if (!recognitionRef.current) {
        if (!initSpeechRecognition()) {
          return
        }
      }

      recognitionRef.current.start()
    } catch (error: any) {
      console.error('启动语音识别失败:', error)
      
      if (error.name === 'InvalidStateError') {
        // 如果状态无效，重新初始化
        recognitionRef.current = null
        if (initSpeechRecognition()) {
          recognitionRef.current.start()
        }
      } else {
        onError?.('启动语音识别失败，请重试')
      }
    }
  }

  // 停止语音识别
  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop()
      } catch (e) {
        console.error('停止语音识别失败:', e)
      }
    }
  }

  // 处理点击事件
  const handleClick = () => {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      resetRecognition()
    }
  }, [])

  if (disabled) {
    return (
      <Button variant="outline" size="sm" disabled>
        <Mic className="h-4 w-4" />
      </Button>
    )
  }

  // 如果不是客户端，显示加载状态
  if (!isClient) {
    return (
      <div className="space-y-2">
        <Button variant="outline" size="sm" disabled>
          <Mic className="h-4 w-4" />
        </Button>
        <div className="text-xs text-muted-foreground">
          <div className="flex items-center space-x-1">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>正在初始化...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {/* 语音识别按钮 */}
      <Button
        onClick={handleClick}
        disabled={isProcessing || !isSpeechRecognitionSupported()}
        variant={isListening ? "destructive" : "outline"}
        size="sm"
        className={`
          ${isListening ? "animate-pulse bg-red-500 hover:bg-red-600" : ""}
          ${isProcessing ? "opacity-50 cursor-not-allowed" : ""}
        `}
        title={isListening ? "停止录音" : "点击开始语音识别"}
      >
        {isProcessing ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isListening ? (
          <Square className="h-4 w-4" />
        ) : (
          <Mic className="h-4 w-4" />
        )}
      </Button>

      {/* 状态指示器 */}
      <div className="text-xs text-muted-foreground">
        {isProcessing ? (
          <div className="flex items-center space-x-1">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>正在处理语音...</span>
          </div>
        ) : isListening ? (
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-red-600">正在听取您的语音...</span>
          </div>
        ) : !isSpeechRecognitionSupported() ? (
          <div className="flex items-center space-x-1">
            <span className="text-orange-600">浏览器不支持语音识别</span>
          </div>
        ) : (
          <div className="flex items-center space-x-1">
            <Mic className="h-3 w-3" />
            <span>点击麦克风开始说话</span>
          </div>
        )}
      </div>
    </div>
  )
}