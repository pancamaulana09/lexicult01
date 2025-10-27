"use client"

interface ErrorProps {
  error?: Error & { digest?: string }
  reset?: () => void
}

const Error: React.FC<ErrorProps> = ({
  error,
  reset
}) => {
  const message = error?.message || "Something went wrong"
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="text-center">
        <div className="text-6xl mb-4">⚠️</div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Oops!</h1>
        <p className="text-gray-600 mb-6">{message}</p>
        {reset && (
          <button
            onClick={reset}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Try Again
          </button>
        )}
      </div>
    </div>
  );
};

export default Error;