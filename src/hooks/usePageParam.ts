import { useCallback, useEffect, useState } from 'react'

function readPage(): number {
  const value = Number(new URLSearchParams(window.location.search).get('page'))
  return Number.isInteger(value) && value >= 1 ? value : 1
}

export function usePageParam(): [number, (page: number) => void] {
  const [page, setPageState] = useState(readPage)

  useEffect(() => {
    const onPopState = () => setPageState(readPage())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const setPage = useCallback((next: number) => {
    const url = new URL(window.location.href)
    url.searchParams.set('page', String(next))
    window.history.pushState(null, '', url)
    setPageState(next)
  }, [])

  return [page, setPage]
}
