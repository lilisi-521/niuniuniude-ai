'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Mic, Square, AlertCircle, CheckCircle, Loader2 } from 'lucide-react'
import { useAudioRecorder } from '@/hooks/useAudioRecorder'

interface AudioRecorderProps {
  onRecordingComplete: (audioBlob: Blob) => void
  onError?: (error: string) => void
  disabled?: boolean
}

export function AudioRecorder({ onRecordingComplete, onError, disabled = false }: AudioRecorderProps) {
  const {
    isRecording,
    isInitializing,
    audioLevel,
    startRecording,
    stopRecording,
    hasPermission,
    permissionError,
    checkPermission
  } = useAudioRecorder()

  const handleStartRecording = async () => {
    try {
      await startRecording()
    } catch (error) {
      onError?.(error instanceof Error ? error.message : '录音失败')
    }
  }

  const handleStopRecording = async () => {
    try {
      const audioBlob = await stopRecording()
      if (audioBlob) {
        onRecordingComplete(audioBlob)
      }
    } catch (error) {
      onError?.(error instanceof Error ? error.message : '录音失败')
    }
  }

  const handleCheckPermission = async () => {
    try {
      await checkPermission()
    } catch (error) {
      onError?.(error instanceof Error ? error.message : '权限检查失败')
    }
  }

  // 如果有错误，通知父组件
  useEffect(() => {
    if (permissionError) {
      onError?.(permissionError)
    }
  }, [permissionError, onError])

  if (disabled) {
    return (
      <Button variant="outline" size="sm" disabled>
        <Mic className="h-4 w-4" />
      </Button>
    )
  }

  return (
    <div className="space-y-2">
      {/* 录音按钮 */}
      <Button
        onClick={isRecording ? handleStopRecording : handleStartRecording}
        disabled={isInitializing || !!permissionError}
        variant={isRecording ? "destructive" : "outline"}
        size="sm"
        className={`
          ${isRecording ? "animate-pulse bg-red-500 hover:bg-red-600" : ""}
          ${isInitializing ? "opacity-50 cursor-not-allowed" : ""}
        `}
        title={isRecording ? "停止录音" : permissionError ? permissionError : "开始录音"}
      >
        {isInitializing ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isRecording ? (
          <Square className="h-4 w-4" />
        ) : (
          <Mic className="h-4 w-4" />
        )}
      </Button>

      {/* 状态指示器 */}
      <div className="text-xs text-muted-foreground">
        {isInitializing ? (
          <div className="flex items-center space-x-1">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>正在初始化麦克风...</span>
          </div>
        ) : isRecording ? (
          <div className="space-y-1">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-red-600">正在录音...</span>
            </div>
            {/* 音频级别指示器 */}
            <div className="w-full bg-gray-200 rounded-full h-1">
              <div 
                className="bg-red-500 h-1 rounded-full transition-all duration-100"
                style={{ width: `${Math.min(audioLevel / 2, 100)}%` }}
              ></div>
            </div>
          </div>
        ) : permissionError ? (
          <div className="space-y-1">
            <div className="flex items-center space-x-1">
              <AlertCircle className="h-3 w-3 text-red-500" />
              <span className="text-red-600">{permissionError}</span>
            </div>
            <Button
              onClick={handleCheckPermission}
              variant="outline"
              size="sm"
              className="h-6 text-xs"
            >
              重试
            </Button>
          </div>
        ) : hasPermission ? (
          <div className="flex items-center space-x-1">
            <CheckCircle className="h-3 w-3 text-green-500" />
            <span className="text-green-600">麦克风已就绪</span>
          </div>
        ) : (
          <div className="flex items-center space-x-1">
            <Mic className="h-3 w-3" />
            <span>点击麦克风开始录音</span>
          </div>
        )}
      </div>
    </div>
  )
}