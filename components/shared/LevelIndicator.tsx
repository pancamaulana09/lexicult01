export function LevelIndicator({ level }: { level: string }) {
  const levelColors: any = {
    'A1': 'bg-red-100 text-red-800',
    'A2': 'bg-orange-100 text-orange-800',
    'B1': 'bg-yellow-100 text-yellow-800',
    'B2': 'bg-green-100 text-green-800',
    'C1': 'bg-blue-100 text-blue-800',
    'C2': 'bg-purple-100 text-purple-800'
  }

  return (
    <span className={`
      inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
      ${levelColors[level] || 'bg-gray-100 text-gray-800'}
    `}>
      {level}
    </span>
  )
}