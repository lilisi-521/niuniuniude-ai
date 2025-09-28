import { NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { text, voice = 'FEMALE_GENTLE', language = 'zh-CN' } = body

    if (!text) {
      return NextResponse.json(
        { error: 'No text provided' },
        { status: 400 }
      )
    }

    // Map voice types to specific voice parameters
    const voiceConfig = {
      FEMALE_GENTLE: { voice: 'female', pitch: 1.0, speed: 0.9 },
      FEMALE_BRIGHT: { voice: 'female', pitch: 1.2, speed: 1.1 },
      FEMALE_MATURE: { voice: 'female', pitch: 0.8, speed: 0.8 },
      MALE_DEEP: { voice: 'male', pitch: 0.7, speed: 0.8 },
      MALE_WARM: { voice: 'male', pitch: 0.9, speed: 0.9 },
      MALE_YOUNG: { voice: 'male', pitch: 1.1, speed: 1.0 },
      CHILD_CUTE: { voice: 'child', pitch: 1.3, speed: 1.0 },
      ELDERLY_WARM: { voice: 'elderly', pitch: 0.6, speed: 0.7 },
      NEUTRAL_CALM: { voice: 'neutral', pitch: 1.0, speed: 0.8 },
      ANIME_STYLE: { voice: 'anime', pitch: 1.4, speed: 1.2 }
    }

    const config = voiceConfig[voice as keyof typeof voiceConfig] || voiceConfig.FEMALE_GENTLE

    // Use ZAI for text-to-speech conversion
    const zai = await ZAI.create()

    try {
      // Call text-to-speech function with voice configuration
      const result = await zai.functions.invoke('text_to_speech', {
        text,
        voice: config.voice,
        language,
        speed: config.speed,
        pitch: config.pitch
      })

      if (result && result.audio_data) {
        // Generate unique filename
        const timestamp = Date.now()
        const randomId = Math.random().toString(36).substring(2, 15)
        const fileName = `speech-${timestamp}-${randomId}.mp3`
        
        // Save audio file
        const { writeFile, mkdir } = await import('fs/promises')
        const { join } = await import('path')
        
        const uploadDir = join(process.cwd(), 'public', 'audio')
        try {
          await mkdir(uploadDir, { recursive: true })
        } catch (error) {
          // Directory already exists
        }
        
        const filePath = join(uploadDir, fileName)
        const audioBuffer = Buffer.from(result.audio_data, 'base64')
        await writeFile(filePath, audioBuffer)

        return NextResponse.json({
          audio_url: `/audio/${fileName}`,
          duration: result.duration || 0,
          text: text,
          voice: voice
        })
      } else {
        throw new Error('Text-to-speech conversion failed: No audio data returned')
      }
    } catch (functionError) {
      console.error('Text-to-speech function not available:', functionError)
      // 如果text_to_speech函数不可用，返回一个特定的错误代码
      return NextResponse.json(
        { error: 'TEXT_TO_SPEECH_NOT_AVAILABLE', message: 'Text-to-speech function is not available' },
        { status: 503 }
      )
    }

  } catch (error) {
    console.error('Text-to-speech error:', error)
    return NextResponse.json(
      { error: 'Failed to convert text to speech' },
      { status: 500 }
    )
  }
}