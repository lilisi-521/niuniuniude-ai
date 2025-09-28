'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Mic, Square, Loader2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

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
  const [retryCount, setRetryCount] = useState(0)
  const [lastErrorType, setLastErrorType] = useState<string | null>(null)
  const MAX_RETRIES = 3
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const { toast } = useToast()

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
    
    // 增加语音识别的稳定性配置
    recognition.maxAlternatives = 1
    
    recognition.onstart = function() {
      console.log('语音识别开始')
      setIsListening(true)
    }

    recognition.onresult = function(event: SpeechRecognitionEvent) {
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

    recognition.onerror = function(event: SpeechRecognitionErrorEvent) {
      console.error('语音识别错误:', event.error, ', 错误消息:', event.message || '无')
      
      // 如果错误类型变化，重置重试计数
      if (event.error !== lastErrorType) {
        setRetryCount(0)
        setLastErrorType(event.error)
      }
      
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
          errorMessage = '网络错误，正在尝试重试...'
          console.log('检测到网络错误，将在短暂延迟后重试...')
          
          // 网络错误时尝试自动重试
          if (retryCount < MAX_RETRIES) {
            setRetryCount(prev => prev + 1)
            console.log(`第${retryCount + 1}次尝试重试...`)
            resetRecognition()
            
            // 清除之前可能存在的重试超时
            if (retryTimeoutRef.current) {
              clearTimeout(retryTimeoutRef.current)
            }
            
            // 指数退避重试策略
            const delay = 1000 * Math.pow(1.5, retryCount)
            retryTimeoutRef.current = setTimeout(() => {
              if (!isListening && !isProcessing) {
                console.log('尝试重新初始化并启动语音识别...')
                // 确保初始化成功后再启动
                if (initSpeechRecognition() && recognitionRef.current) {
                  try {
                    console.log(`执行网络错误第${retryCount + 1}次重试...`)
                    recognitionRef.current.start()
                  } catch (retryError) {
                    console.error('重试失败:', retryError)
                    setRetryCount(0) // 重置重试计数
                    const finalMessage = '语音识别网络连接失败，请检查网络后重试'
                    onError?.(finalMessage)
                    toast?.({ title: '语音识别错误', description: finalMessage, variant: 'destructive' })
                  }
                } else {
                  console.error('初始化语音识别失败')
                  setRetryCount(0)
                  onError?.('语音识别初始化失败，请稍后重试')
                }
              }
            }, delay)
          } else {
            console.log('已达到最大重试次数，停止重试')
            setRetryCount(0) // 重置重试计数
            const finalMessage = '语音识别网络连接持续失败，请检查您的网络连接后重试'
            onError?.(finalMessage)
            toast?.({ title: '语音识别错误', description: finalMessage, variant: 'destructive' })
            resetRecognition()
          }
          return
        case 'aborted':
          errorMessage = '语音识别被中断，正在尝试重新开始...'
          console.log('检测到中断错误，将在短暂延迟后重试...')
          
          // 中断错误时尝试自动重试，使用指数退避策略
          if (retryCount < MAX_RETRIES) {
            setRetryCount(prev => prev + 1)
            console.log(`第${retryCount + 1}次尝试重试...`)
            resetRecognition()
            
            // 清除之前可能存在的重试超时
            if (retryTimeoutRef.current) {
              clearTimeout(retryTimeoutRef.current)
            }
            
            // 指数退避重试策略
            const delay = 1000 * Math.pow(1.5, retryCount)
            retryTimeoutRef.current = setTimeout(() => {
              if (!isListening && !isProcessing) {
                console.log('尝试重新初始化并启动语音识别...')
                // 确保初始化成功后再启动
                if (initSpeechRecognition() && recognitionRef.current) {
                  try {
                    console.log(`执行中断错误第${retryCount + 1}次重试...`)
                    recognitionRef.current.start()
                  } catch (retryError) {
                    console.error('重试失败:', retryError)
                    setRetryCount(0) // 重置重试计数
                    const finalMessage = '语音识别被中断，请检查麦克风状态后重试'
                    onError?.(finalMessage)
                    toast?.({ title: '语音识别错误', description: finalMessage, variant: 'destructive' })
                  }
                } else {
                  console.error('初始化语音识别失败')
                  setRetryCount(0)
                  onError?.('语音识别初始化失败，请稍后重试')
                }
              }
            }, delay)
          } else {
            console.log('已达到最大重试次数，停止重试')
            setRetryCount(0) // 重置重试计数
            const finalMessage = '语音识别持续被中断，请检查网络和麦克风状态后重试'
            onError?.(finalMessage)
            toast?.({ title: '语音识别错误', description: finalMessage, variant: 'destructive' })
            resetRecognition()
          }
          return
        default:
          errorMessage = `语音识别错误: ${event.error}`
      }
      
      onError?.(errorMessage)
      // 对于非重试类型的错误，也显示toast
      if (!['network', 'aborted'].includes(event.error)) {
        toast?.({ title: '语音识别错误', description: errorMessage, variant: 'destructive' })
      }
      resetRecognition()
    }

    recognition.onend = function() {
      console.log('语音识别结束')
      // 检查是否仍在监听状态且不是主动停止
      if (isListening) {
        console.log('检测到语音识别意外结束，尝试安全重启...')
        // 使用延迟来避免快速重启导致的问题
        setTimeout(function() {
          // 再次检查状态，确保仍然需要重启
          if (isListening) {
            try {
              // 安全重启：先重置再初始化
              resetRecognition()
              if (initSpeechRecognition() && recognitionRef.current) {
                console.log('执行意外结束后的安全重启...')
                recognitionRef.current.start()
              }
            } catch (restartError) {
              console.error('重新启动语音识别失败:', restartError)
              // 重置状态以允许用户手动重试
              setIsListening(false)
              const finalMessage = '语音识别意外中断，请手动重试'
              onError?.(finalMessage)
              toast?.({ title: '语音识别错误', description: finalMessage, variant: 'destructive' })
            }
          }
        }, 200)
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
    console.log('重置语音识别状态...')
    
    // 清除所有超时计时器
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current)
      retryTimeoutRef.current = null
    }
    
    // 安全停止并清除语音识别实例
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort() // 使用abort代替stop，更安全地立即停止
        recognitionRef.current.onstart = null
        recognitionRef.current.onresult = null
        recognitionRef.current.onerror = null
        recognitionRef.current.onend = null
      } catch (e) {
        console.error('清除语音识别实例时出错:', e)
      } finally {
        recognitionRef.current = null // 无论如何都清除引用
      }
    }
    
    // 重置所有状态
    setIsListening(false)
  }

  // 开始语音识别
  const startListening = () => {
    if (isListening || isProcessing || !isClient) {
      console.warn('语音识别无法启动：当前状态不允许', { isListening, isProcessing, isClient })
      return
    }

    console.log('开始启动语音识别...')
    try {
      // 确保在开始前重置状态
      resetRecognition()
      
      // 重新初始化语音识别
      if (!initSpeechRecognition()) {
        console.error('语音识别初始化失败')
        return
      }

      // 确保recognitionRef.current存在再调用start
      if (recognitionRef.current) {
        recognitionRef.current.start()
      } else {
        console.error('语音识别实例未正确初始化')
        onError?.('语音识别初始化失败，请重试')
      }
    } catch (error: any) {
      console.error('启动语音识别失败:', error)
      
      // 重置状态
      resetRecognition()
      
      if (error.name === 'InvalidStateError') {
        console.log('检测到InvalidStateError，将在短暂延迟后重试...')
        // 短暂延迟后重新初始化
        setTimeout(() => {
          recognitionRef.current = null
          if (initSpeechRecognition() && recognitionRef.current) {
            try {
              recognitionRef.current.start()
            } catch (retryError) {
              console.error('重试启动失败:', retryError)
              const finalMessage = '语音识别启动失败，请检查浏览器权限和网络连接'
              onError?.(finalMessage)
              toast?.({ title: '语音识别错误', description: finalMessage, variant: 'destructive' })
            }
          }
        }, 500)
      } else {
        const finalMessage = `语音识别启动失败: ${error.message || '未知错误'}`
        onError?.(finalMessage)
        toast?.({ title: '语音识别错误', description: finalMessage, variant: 'destructive' })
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
        // 即使停止失败，也要重置状态
        setIsListening(false)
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
      console.log('SpeechRecognition组件卸载，执行清理...')
      resetRecognition()
      // 确保清除所有可能的超时
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current)
        retryTimeoutRef.current = null
      }
      setRetryCount(0)
      setLastErrorType(null)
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