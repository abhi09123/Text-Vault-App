import React, { useState, useEffect } from 'react'

export function MobileDebug() {
  const [debugInfo, setDebugInfo] = useState<any>({})
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Only show debug on mobile or when explicitly requested
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    const showDebug = isMobile || window.location.search.includes('debug=true')
    
    if (showDebug) {
      setDebugInfo({
        userAgent: navigator.userAgent,
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight,
          devicePixelRatio: window.devicePixelRatio
        },
        connection: (navigator as any).connection ? {
          effectiveType: (navigator as any).connection.effectiveType,
          downlink: (navigator as any).connection.downlink,
          rtt: (navigator as any).connection.rtt
        } : 'Not available',
        storage: {
          localStorage: typeof localStorage !== 'undefined',
          sessionStorage: typeof sessionStorage !== 'undefined'
        },
        serviceWorker: 'serviceWorker' in navigator,
        online: navigator.onLine,
        cookieEnabled: navigator.cookieEnabled,
        language: navigator.language,
        platform: navigator.platform,
        timestamp: new Date().toISOString()
      })
    }
  }, [])

  if (!debugInfo.userAgent) return null

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        onClick={() => setIsVisible(!isVisible)}
        className="bg-red-500 text-white px-3 py-2 rounded-full text-xs font-bold shadow-lg"
      >
        DEBUG
      </button>
      
      {isVisible && (
        <div className="absolute bottom-12 right-0 bg-black text-white p-4 rounded-lg shadow-xl max-w-sm max-h-96 overflow-auto text-xs">
          <div className="mb-2 font-bold">Mobile Debug Info</div>
          <pre className="whitespace-pre-wrap">
            {JSON.stringify(debugInfo, null, 2)}
          </pre>
          <div className="mt-4 space-y-2">
            <button
              onClick={() => window.location.reload()}
              className="block w-full bg-blue-500 text-white px-2 py-1 rounded text-xs"
            >
              Reload Page
            </button>
            <button
              onClick={() => {
                localStorage.clear()
                sessionStorage.clear()
                window.location.reload()
              }}
              className="block w-full bg-red-500 text-white px-2 py-1 rounded text-xs"
            >
              Clear Storage & Reload
            </button>
            <button
              onClick={() => {
                if ('serviceWorker' in navigator) {
                  navigator.serviceWorker.getRegistrations().then(registrations => {
                    registrations.forEach(registration => registration.unregister())
                    window.location.reload()
                  })
                }
              }}
              className="block w-full bg-yellow-500 text-white px-2 py-1 rounded text-xs"
            >
              Clear SW & Reload
            </button>
          </div>
        </div>
      )}
    </div>
  )
}