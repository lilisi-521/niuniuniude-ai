'use client'

import { useState, useRef, useEffect } from 'react'

interface UseAudioRecorderReturn {
  isRecording: boolean
  isInitializing: boolean
  audioLevel: number
  startRecording: () => Promise<void>
  stopRecording: () => Promise<Blob | null>
  hasPermission: boolean
  permissionError: string | null
  checkPermission: () => Promise<boolean>
}

export function useAudioRecorder(): UseAudioRecorderReturn {
  const [isRecording, setIsRecording] = useState(false)
  const [isInitializing, setIsInitializing] = useState(false)
  const [hasPermission, setHasPermission] = useState(false)
  const [permissionError, setPermissionError] = useState<string | null>(null)
  const [audioLevel, setAudioLevel] = useState(0)
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioStreamRef = useRef<MediaStream | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  // 清理资源
  const cleanup = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
    
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach(track => track.stop())
      audioStreamRef.current = null
    }
    
    if (audioContextRef.current) {
      audioContextRef.current.close()
      audioContextRef.current = null
    }
    
    analyserRef.current = null
    mediaRecorderRef.current = null
    audioChunksRef.current = []
    setIsRecording(false)
    setAudioLevel(0)
  }

  // 检查麦克风权限
  const checkPermission = async (): Promise<boolean> => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setPermissionError('您的浏览器不支持语音录制功能')
        return false
      }

      // 尝试获取权限
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        }
      })
      
      // 立即停止流，只是测试权限
      stream.getTracks().forEach(track => track.stop())
      
      setHasPermission(true)
      setPermissionError(null)
      return true
    } catch (error: any) {
      console.error('Permission check failed:', error)
      
      if (error.name === 'NotAllowedError' || error.message.includes('Permission denied')) {
        setPermissionError('麦克风权限被拒绝，请在浏览器设置中允许使用麦克风')
      } else if (error.name === 'NotFoundError' || error.message.includes('No such device')) {
        setPermissionError('未找到麦克风设备，请检查设备连接')
      } else if (error.name === 'NotReadableError' || error.message.includes('Could not start')) {
        setPermissionError('麦克风被其他应用占用，请关闭其他使用麦克风的应用')
      } else {
        setPermissionError('无法访问麦克风：' + error.message)
      }
      
      setHasPermission(false)
      return false
    }
  }

  // 设置音频级别监控
  const setupAudioLevelMonitoring = (stream: MediaStream) => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const analyser = audioContext.createAnalyser()
      const source = audioContext.createMediaStreamSource(stream)
      
      source.connect(analyser)
      analyser.fftSize = 256
      analyserRef.current = analyser
      audioContextRef.current = audioContext
      
      const bufferLength = analyser.frequencyBinCount
      const dataArray = new Uint8Array(bufferLength)
      
      const updateAudioLevel = () => {
        if (!isRecording) return
        
        analyser.getByteFrequencyData(dataArray)
        let sum = 0
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i]
        }
        const average = sum / bufferLength
        setAudioLevel(average)
        
        animationFrameRef.current = requestAnimationFrame(updateAudioLevel)
      }
      
      updateAudioLevel()
    } catch (error) {
      console.error('Failed to setup audio level monitoring:', error)
    }
  }

  // 开始录音
  const startRecording = async (): Promise<void> => {
    if (isRecording) return
    
    try {
      setIsInitializing(true)
      setPermissionError(null)
      
      // 检查权限
      if (!hasPermission) {
        const permissionGranted = await checkPermission()
        if (!permissionGranted) {
          return
        }
      }
      
      // 获取音频流
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        }
      })
      
      audioStreamRef.current = stream
      
      // 设置音频级别监控
      setupAudioLevelMonitoring(stream)
      
      // 创建 MediaRecorder
      const options = { mimeType: 'audio/webm;codecs=opus' }
      const recorder = new MediaRecorder(stream, options)
      mediaRecorderRef.current = recorder
      
      audioChunksRef.current = []
      
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }
      
      recorder.onstop = () => {
        // 录音停止后的处理在 stopRecording 函数中进行
      }
      
      recorder.onerror = (event) => {
        console.error('MediaRecorder error:', event)
        setPermissionError('录音设备错误')
        cleanup()
      }
      
      recorder.start()
      setIsRecording(true)
      
    } catch (error: any) {
      console.error('Failed to start recording:', error)
      
      if (error.name === 'NotAllowedError' || error.message.includes('Permission denied')) {
        setPermissionError('麦克风权限被拒绝，请在浏览器设置中允许使用麦克风')
      } else if (error.name === 'NotFoundError' || error.message.includes('No such device')) {
        setPermissionError('未找到麦克风设备，请检查设备连接')
      } else if (error.name === 'NotReadableError' || error.message.includes('Could not start')) {
        setPermissionError('麦克风被其他应用占用，请关闭其他使用麦克风的应用')
      } else {
        setPermissionError('录音失败：' + error.message)
      }
      
      cleanup()
    } finally {
      setIsInitializing(false)
    }
  }

  // 停止录音
  const stopRecording = async (): Promise<Blob | null> => {
    if (!isRecording || !mediaRecorderRef.current) {
      return null
    }
    
    try {
      return new Promise((resolve) => {
        if (mediaRecorderRef.current) {
          mediaRecorderRef.current.onstop = () => {
            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
            cleanup()
            resolve(audioBlob)
          }
          mediaRecorderRef.current.stop()
        } else {
          cleanup()
          resolve(null)
        }
      })
    } catch (error) {
      console.error('Failed to stop recording:', error)
      cleanup()
      return null
    }
  }

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      cleanup()
    }
  }, [])

  return {
    isRecording,
    isInitializing,
    audioLevel,
    startRecording,
    stopRecording,
    hasPermission,
    permissionError,
    checkPermission
  }
}