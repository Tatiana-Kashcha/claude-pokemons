import { useCallback, useEffect, useRef, useState } from 'react'

interface CatalogParams {
  page: number
  query: string
}

function readParams(): CatalogParams {
  const params = new URLSearchParams(window.location.search)
  const page = Number(params.get('page'))
  return {
    page: Number.isInteger(page) && page >= 1 ? page : 1,
    query: params.get('q') ?? '',
  }
}

function buildUrl({ page, query }: CatalogParams, keepPageOne: boolean): URL {
  const url = new URL(window.location.href)
  if (page === 1 && !keepPageOne) {
    url.searchParams.delete('page')
  } else {
    url.searchParams.set('page', String(page))
  }
  if (query.trim()) {
    url.searchParams.set('q', query)
  } else {
    url.searchParams.delete('q')
  }
  return url
}

// `input` is the text in the search field. `query` is the applied search:
// it changes on submitSearch() or when the field is cleared.
export function useCatalogParams() {
  const [params, setParams] = useState(readParams)
  const [input, setInputState] = useState(params.query)
  // Latest values for the callbacks, so they stay stable.
  const paramsRef = useRef(params)
  const inputRef = useRef(input)

  const update = useCallback((next: CatalogParams) => {
    paramsRef.current = next
    setParams(next)
  }, [])

  const updateInput = useCallback((next: string) => {
    inputRef.current = next
    setInputState(next)
  }, [])

  useEffect(() => {
    const onPopState = () => {
      const next = readParams()
      update(next)
      updateInput(next.query)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [update, updateInput])

  const applyQuery = useCallback(
    (query: string) => {
      const prev = paramsRef.current
      // Extra spaces do not change the search, so the page stays.
      if (query.trim() === prev.query.trim()) return
      const next = { page: 1, query }
      window.history.pushState(null, '', buildUrl(next, false))
      update(next)
    },
    [update],
  )

  const setPage = useCallback(
    (page: number) => {
      const next = { ...paramsRef.current, page }
      window.history.pushState(null, '', buildUrl(next, true))
      update(next)
    },
    [update],
  )

  const setInput = useCallback(
    (text: string) => {
      updateInput(text)
      // An empty field shows the whole catalog at once.
      if (!text.trim()) applyQuery('')
    },
    [applyQuery, updateInput],
  )

  const submitSearch = useCallback(() => {
    applyQuery(inputRef.current)
  }, [applyQuery])

  return { ...params, input, setPage, setInput, submitSearch }
}
