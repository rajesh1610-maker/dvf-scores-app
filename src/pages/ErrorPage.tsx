import React, { useEffect } from 'react'
import { Button } from '@/components/ui/button.tsx'
import { useNavigate, useRouteError } from 'react-router-dom'

interface ErrorPageProps {
  error?: Error
  resetError?: () => void
}

const ErrorPage: React.FC<ErrorPageProps> = ({ error: propError, resetError }) => {
  const navigate = useNavigate()
  const routeError = useRouteError()

  const error = propError || routeError

  useEffect(() => {
    if (error) {
      console.error('🚨 Error Caught by ErrorPage:', {
        error,
        timestamp: new Date().toISOString(),
        url: window.location.href,
      })
    }
  }, [error])

  const handleNavHome = () => {
    if (resetError) {
      resetError()
    } else {
      navigate('/')
    }
  }

  const isNotFound = error && typeof error === 'object' && 'status' in error && error.status === 404

  return (
    <div className="container-style rounded-lg px-6 py-8 ring shadow-xl ring-gray-900/5 flex flex-col items-center justify-center p-10 pt-3.5">
      <h1>{isNotFound ? 'Page Not Found' : 'Something went wrong!'}</h1>
      <p>
        {isNotFound
          ? 'The page you are looking for does not exist.'
          : 'We apologize for the inconvenience. Please try again later.'}
      </p>

      {process.env.NODE_ENV === 'development' && error ? (
        <details className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md max-w-lg">
          <summary className="cursor-pointer text-red-700 font-medium">
            Error Details (Development Only)
          </summary>
          <pre className="mt-2 text-xs text-red-600 overflow-auto">
            {error instanceof Error
              ? error.stack
              : typeof error === 'string'
                ? error
                : JSON.stringify(error, null, 2)}
          </pre>
        </details>
      ) : null}

      <div className="mt-6">
        <Button variant="destructive" onClick={handleNavHome}>
          Home
        </Button>
      </div>
    </div>
  )
}

export default ErrorPage

