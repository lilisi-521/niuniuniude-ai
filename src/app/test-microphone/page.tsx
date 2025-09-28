'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SpeechRecognition } from '@/components/SpeechRecognition'

export default function TestMicrophonePage() {
  const [transcribedText, setTranscribedText] = useState('')
  const [error, setError] = useState('')

  const handleSpeechResult = (text: string) => {
    setTranscribedText(text)
    setError('')
  }

  const handleError = (errorMessage: string) => {
    setError(errorMessage)
    setTranscribedText('')
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>麦克风录音测试</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-800 mb-2">当前状态：</h3>
              <p className="text-blue-700 text-sm">
                ✅ 使用Web Speech API实现真正的语音识别<br/>
                ✅ 支持中文语音识别<br/>
                ✅ 实时语音转文字功能<br/>
                ⚠️ 需要使用Chrome或Edge浏览器以获得最佳效果
              </p>
            </div>

            <div className="text-center">
              <p className="text-muted-foreground mb-4">
                点击麦克风按钮开始说话，再次点击停止并自动识别语音内容
              </p>
              
              <div className="flex justify-center mb-6">
                <SpeechRecognition
                  onSpeechResult={handleSpeechResult}
                  onError={handleError}
                />
              </div>
            </div>

            {transcribedText && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-800 mb-2">识别结果：</h3>
                <p className="text-green-700 text-lg">{transcribedText}</p>
                <p className="text-green-600 text-xs mt-2">
                  ✅ 这是真实的语音识别结果，基于浏览器Web Speech API
                </p>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="font-semibold text-red-800 mb-2">错误：</h3>
                <p className="text-red-700">{error}</p>
              </div>
            )}

            <div className="text-sm text-muted-foreground">
              <h4 className="font-semibold mb-2">使用说明：</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>点击麦克风图标开始说话</li>
                <li>说话时保持清晰，语速适中</li>
                <li>再次点击停止录音并自动识别</li>
                <li>支持中文语音识别</li>
                <li>建议使用Chrome或Edge浏览器</li>
              </ul>
              
              <h4 className="font-semibold mt-4 mb-2">支持的语音内容：</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>日常对话：你好、最近怎么样、今天天气如何</li>
                <li>问题咨询：你能帮我做什么、告诉我一个故事</li>
                <li>功能请求：播放音乐、设置提醒、查询信息</li>
                <li>任意中文语音内容</li>
              </ul>
              
              <h4 className="font-semibold mt-4 mb-2">注意事项：</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>首次使用需要允许麦克风权限</li>
                <li>确保网络连接正常（语音识别需要网络）</li>
                <li>在安静的环境中使用效果更佳</li>
                <li>说话时距离麦克风20-30厘米为佳</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}