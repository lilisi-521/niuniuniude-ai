'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SpeechRecognition } from '@/components/SpeechRecognition'

export default function DebugSpeechPage() {
  const [transcribedText, setTranscribedText] = useState('')
  const [error, setError] = useState('')
  const [logs, setLogs] = useState<string[]>([])

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString()
    setLogs(prev => [...prev, `[${timestamp}] ${message}`])
    console.log(message)
  }

  const handleSpeechResult = (text: string) => {
    addLog(`语音识别结果: ${text}`)
    setTranscribedText(text)
    setError('')
  }

  const handleError = (errorMessage: string) => {
    addLog(`语音识别错误: ${errorMessage}`)
    setError(errorMessage)
    setTranscribedText('')
  }

  const clearLogs = () => {
    setLogs([])
    setTranscribedText('')
    setError('')
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              语音识别调试页面
              <Button variant="outline" size="sm" onClick={clearLogs}>
                清除日志
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 测试区域 */}
            <div className="text-center p-6 border rounded-lg">
              <h3 className="text-lg font-semibold mb-4">语音识别测试</h3>
              <SpeechRecognition
                onSpeechResult={handleSpeechResult}
                onError={handleError}
              />
            </div>

            {/* 结果显示 */}
            {transcribedText && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-800 mb-2">识别结果：</h3>
                <p className="text-green-700 text-lg">{transcribedText}</p>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="font-semibold text-red-800 mb-2">错误：</h3>
                <p className="text-red-700">{error}</p>
              </div>
            )}

            {/* 调试日志 */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 mb-2">调试日志：</h3>
              <div className="h-64 overflow-y-auto font-mono text-sm space-y-1">
                {logs.length === 0 ? (
                  <p className="text-gray-500">暂无日志</p>
                ) : (
                  logs.map((log, index) => (
                    <div key={index} className="text-gray-700">
                      {log}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 测试说明 */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-800 mb-2">测试说明：</h3>
              <ul className="text-blue-700 text-sm space-y-1">
                <li>1. 点击麦克风按钮开始语音识别</li>
                <li>2. 说话时保持清晰，语速适中</li>
                <li>3. 再次点击停止录音并查看识别结果</li>
                <li>4. 查看调试日志了解详细执行过程</li>
                <li>5. 支持中文语音识别</li>
                <li>6. 建议使用Chrome或Edge浏览器</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}