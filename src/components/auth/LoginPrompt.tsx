'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'

interface LoginPromptProps {
  message?: string
  redirectPath?: string
}

export function LoginPrompt({ message = "请先登录以继续此操作", redirectPath }: LoginPromptProps) {
  const { isLoading } = useAuth()
  const router = useRouter()

  const handleLogin = () => {
    if (redirectPath) {
      // Store the redirect path in sessionStorage
      sessionStorage.setItem('redirect-after-login', redirectPath)
    }
    router.push('/login')
  }

  const handleRegister = () => {
    if (redirectPath) {
      sessionStorage.setItem('redirect-after-login', redirectPath)
    }
    router.push('/register')
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl text-center">需要登录</CardTitle>
          <CardDescription className="text-center">
            {message}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertDescription>
              登录后您可以：创建AI角色、与角色聊天、喜欢您喜欢的角色等
            </AlertDescription>
          </Alert>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <div className="flex space-x-2 w-full">
            <Button variant="outline" className="flex-1" onClick={handleLogin} disabled={isLoading}>
              登录
            </Button>
            <Button className="flex-1 bg-pink-500 hover:bg-pink-600" onClick={handleRegister} disabled={isLoading}>
              注册
            </Button>
          </div>
          <Button 
            variant="ghost" 
            className="w-full" 
            onClick={() => router.push('/')}
            disabled={isLoading}
          >
            返回首页
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}