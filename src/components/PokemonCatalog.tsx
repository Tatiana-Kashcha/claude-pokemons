import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Pagination from '@mui/material/Pagination'
import TextField from '@mui/material/TextField'
import { useQuery } from '@tanstack/react-query'
import {
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from 'react'
import {
  fetchAllPokemon,
  fetchPokemonPage,
  PAGE_SIZE,
  type PokemonListItem,
  type PokemonPage,
} from '../api/pokemon'
import { useCatalogParams } from '../hooks/useCatalogParams'
import { PokemonCard } from './PokemonCard'
import { PokemonCardSkeleton } from './PokemonCardSkeleton'
import { PokemonDetailsDialog } from './PokemonDetailsDialog'

const GRID_CLASS =
  'grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'

export function PokemonCatalog() {
  const { page, query, input, setPage, setInput, submitSearch } =
    useCatalogParams()
  const search = query.trim().toLowerCase()
  const isSearching = search !== ''
  // `selected` stays set after closing, so the dialog keeps its content
  // during the close animation.
  const [selected, setSelected] = useState<PokemonListItem | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const openDetails = (pokemon: PokemonListItem) => {
    setSelected(pokemon)
    setDialogOpen(true)
  }

  const pageQuery = useQuery({
    queryKey: ['pokemon', 'list', page],
    queryFn: ({ signal }) => fetchPokemonPage(page, signal),
    enabled: !isSearching,
  })

  const allQuery = useQuery({
    queryKey: ['pokemon', 'all'],
    queryFn: ({ signal }) => fetchAllPokemon(signal),
    enabled: isSearching,
  })

  const { isPending, isError, error, refetch } = isSearching
    ? allQuery
    : pageQuery

  let data: PokemonPage | undefined
  if (isSearching) {
    if (allQuery.data) {
      const found = allQuery.data
        .filter((p) => p.name.includes(search))
        .sort((a, b) => a.name.localeCompare(b.name))
      const offset = (page - 1) * PAGE_SIZE
      data = {
        count: found.length,
        items: found.slice(offset, offset + PAGE_SIZE),
      }
    }
  } else {
    data = pageQuery.data
  }

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submitSearch()
  }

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
  } else if (isSearching && data?.count === 0) {
    content = (
      <Alert severity="info">No pokemon found for "{query.trim()}".</Alert>
    )
  } else if (!data?.items.length) {
    content = <Alert severity="info">No pokemon on this page.</Alert>
  } else {
    content = (
      <ul className={GRID_CLASS}>
        {data.items.map((pokemon) => (
          <li key={pokemon.id}>
            <PokemonCard {...pokemon} onClick={() => openDetails(pokemon)} />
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
      <form role="search" className="flex gap-2" onSubmit={handleSearch}>
        <TextField
          type="search"
          label="Search by name"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          fullWidth
        />
        <Button type="submit" variant="contained">
          OK
        </Button>
      </form>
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
      {selected && (
        <PokemonDetailsDialog
          pokemon={selected}
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </section>
  )
}
