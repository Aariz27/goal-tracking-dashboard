import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-32 text-center">
      <h2 className="text-lg font-semibold text-text-primary mb-2">Page not found</h2>
      <p className="text-sm text-text-muted mb-6">This page doesn't exist or has been deleted.</p>
      <Link href="/" className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors">
        ← Back to dashboard
      </Link>
    </div>
  )
}
