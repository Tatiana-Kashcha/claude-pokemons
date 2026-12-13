import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Pagination from '@mui/material/Pagination'
import { useQuery } from '@tanstack/react-query'
import type { ChangeEvent, ReactNode } from 'react'
import { fetchPokemonPage, PAGE_SIZE } from '../api/pokemon'
import { usePageParam } from '../hooks/usePageParam'
import { PokemonCard } from './PokemonCard'
import { PokemonCardSkeleton } from './PokemonCardSkeleton'

const GRID_CLASS =
  'grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'

export function PokemonCatalog() {
  const [page, setPage] = usePageParam()

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['pokemon', 'list', page],
    queryFn: ({ signal }) => fetchPokemonPage(page, signal),
  })

  const handlePageChange = (_event: ChangeEvent<unknown>, value: number) => {
    setPage(value)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  let content: ReactNode
  if (isPending) {
    content = (
      <div className={GRID_CLASS} aria-busy="true" aria-label="Loading pokemon">
        {Array.from({ length: PAGE_SIZE }, (_, i) => (
          <PokemonCardSkeleton key={i} />
        ))}
      </div>
    )
  } else if (isError) {
    content = (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={() => void refetch()}>
            Retry
          </Button>
        }
      >
        Failed to load pokemon. {error.message}
      </Alert>
    )
  } else if (data.items.length === 0) {
    content = <Alert severity="info">No pokemon on this page.</Alert>
  } else {
    content = (
      <ul className={GRID_CLASS}>
        {data.items.map((pokemon) => (
          <li key={pokemon.id}>
            <PokemonCard {...pokemon} />
          </li>
        ))}
      </ul>
    )
  }

  // Hide pagination on an empty page, e.g. ?page= past the last page.
  const pageCount =
    data && data.items.length > 0 ? Math.ceil(data.count / PAGE_SIZE) : 0

  return (
    <section className="flex flex-col gap-6">
      {content}
      {pageCount > 0 && (
        <div className="flex justify-center">
          <Pagination
            count={pageCount}
            page={page}
            onChange={handlePageChange}
            color="primary"
            siblingCount={1}
          />
        </div>
      )}
    </section>
  )
}
