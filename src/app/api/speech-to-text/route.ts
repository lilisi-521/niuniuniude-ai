import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const audioFile = formData.get('audio') as File

    if (!audioFile) {
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 }
      )
    }

    console.log('Audio file received:', {
      name: audioFile.name,
      size: audioFile.size,
      type: audioFile.type
    })

    // Since z-ai-web-dev-sdk doesn't support speech_to_text function,
    // we'll return a mock response for now
    // In a real implementation, you would use a service like:
    // - Google Cloud Speech-to-Text
    // - Azure Speech Services
    // - AWS Transcribe
    // - OpenAI Whisper API
    
    // For demonstration purposes, we'll simulate speech recognition
    // In production, replace this with actual speech-to-text service
    
    console.log('Simulating speech-to-text processing...')
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Mock recognized text - in real implementation, this would come from the speech service
    const mockTexts = [
      "你好，我想和你聊天",
      "今天天气怎么样",
      "你能帮我做些什么",
      "很高兴见到你",
      "这是一个测试录音"
    ]
    
    const recognizedText = mockTexts[Math.floor(Math.random() * mockTexts.length)]
    
    console.log('Mock speech recognition result:', recognizedText)

    return NextResponse.json({
      text: recognizedText,
      confidence: 0.95,
      note: 'This is a mock implementation. Replace with actual speech-to-text service in production.'
    })

  } catch (error) {
    console.error('Speech-to-text error:', error)
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    })
    
    return NextResponse.json(
      { 
        error: 'Failed to convert speech to text',
        details: error.message,
        suggestion: 'Please check if the audio file is valid and try again'
      },
      { status: 500 }
    )
  }
}