'use client'

import { useAuth } from '@/contexts/AuthContext'

export default function DebugAuthPage() {
  const { user, isAuthenticated, isInitialized } = useAuth()

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold">认证状态调试</h1>
        
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">认证状态</h2>
            <p>isInitialized: {isInitialized ? '✅' : '❌'}</p>
            <p>isAuthenticated: {isAuthenticated ? '✅' : '❌'}</p>
          </div>

          <div>
            <h2 className="text-lg font-semibold">用户信息</h2>
            {user ? (
              <pre className="bg-muted p-4 rounded-lg overflow-auto">
                {JSON.stringify(user, null, 2)}
              </pre>
            ) : (
              <p>❌ 没有用户数据</p>
            )}
          </div>

          <div>
            <h2 className="text-lg font-semibold">LocalStorage 数据</h2>
            {typeof window !== 'undefined' ? (
              <div className="space-y-2">
                <p>auth-token: {localStorage.getItem('auth-token') ? '✅' : '❌'}</p>
                <p>user-data: {localStorage.getItem('user-data') ? '✅' : '❌'}</p>
                {localStorage.getItem('user-data') && (
                  <pre className="bg-muted p-4 rounded-lg overflow-auto">
                    {JSON.stringify(JSON.parse(localStorage.getItem('user-data') || '{}'), null, 2)}
                  </pre>
                )}
              </div>
            ) : (
              <p>❌ Window 对象不可用</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}