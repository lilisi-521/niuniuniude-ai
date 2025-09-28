'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Mic, Square, Loader2 } from 'lucide-react'

interface SimpleAudioRecorderProps {
  onAudioComplete: (text: string) => void
  onError?: (error: string) => void
  disabled?: boolean
}

export function SimpleAudioRecorder({ onAudioComplete, onError, disabled = false }: SimpleAudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])

  const startRecording = async () => {
    if (isRecording || isProcessing) return

    try {
      // 直接尝试获取麦克风权限并开始录音
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        }
      })

      audioChunksRef.current = []
      
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' })
      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      recorder.onstop = async () => {
        // 停止所有音轨
        stream.getTracks().forEach(track => track.stop())
        
        // 处理录音数据
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        await processAudio(audioBlob)
      }

      recorder.start()
      setIsRecording(true)
      
    } catch (error: any) {
      console.error('Failed to start recording:', error)
      let errorMessage = '录音失败'
      
      if (error.name === 'NotAllowedError' || error.message.includes('Permission denied')) {
        errorMessage = '麦克风权限被拒绝，请在浏览器设置中允许使用麦克风'
      } else if (error.name === 'NotFoundError' || error.message.includes('No such device')) {
        errorMessage = '未找到麦克风设备，请检查设备连接'
      } else if (error.name === 'NotReadableError' || error.message.includes('Could not start')) {
        errorMessage = '麦克风被其他应用占用，请关闭其他使用麦克风的应用'
      }
      
      onError?.(errorMessage)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      setIsProcessing(true)
    }
  }

  const processAudio = async (audioBlob: Blob) => {
    try {
      console.log('Processing audio blob:', {
        size: audioBlob.size,
        type: audioBlob.type
      })

      // 转换语音为文字
      const formData = new FormData()
      formData.append('audio', audioBlob, 'recording.webm')

      console.log('Sending request to speech-to-text API...')

      const response = await fetch('/api/speech-to-text', {
        method: 'POST',
        body: formData
      })

      console.log('Speech-to-text response status:', response.status)

      if (response.ok) {
        const data = await response.json()
        console.log('Speech-to-text response data:', data)
        
        const text = data.text?.trim()
        
        if (text) {
          onAudioComplete(text)
        } else {
          onError?.('未能识别到语音内容，请重试')
        }
      } else {
        const errorData = await response.json()
        console.error('Speech-to-text error response:', errorData)
        
        const errorMessage = errorData.error || errorData.details || '语音识别失败'
        const suggestion = errorData.suggestion || ''
        
        onError?.(errorMessage + (suggestion ? ` (${suggestion})` : ''))
      }
    } catch (error) {
      console.error('Failed to process audio:', error)
      onError?.('语音处理失败，请检查网络连接并重试')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleClick = () => {
    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  if (disabled) {
    return (
      <Button variant="outline" size="sm" disabled>
        <Mic className="h-4 w-4" />
      </Button>
    )
  }

  return (
    <Button
      onClick={handleClick}
      disabled={isProcessing}
      variant={isRecording ? "destructive" : "outline"}
      size="sm"
      className={`
        ${isRecording ? "animate-pulse bg-red-500 hover:bg-red-600" : ""}
        ${isProcessing ? "opacity-50 cursor-not-allowed" : ""}
      `}
      title={isRecording ? "停止录音" : "点击录音"}
    >
      {isProcessing ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isRecording ? (
        <Square className="h-4 w-4" />
      ) : (
        <Mic className="h-4 w-4" />
      )}
    </Button>
  )
}