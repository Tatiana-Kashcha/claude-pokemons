import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import { useQuery } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import {
  fetchPokemonDetails,
  type PokemonDetails,
  type PokemonListItem,
} from '../api/pokemon'
import { capitalize, formatName } from '../utils/format'

interface PokemonDetailsDialogProps {
  pokemon: PokemonListItem
  open: boolean
  onClose: () => void
}

const TITLE_ID = 'pokemon-details-title'

export function PokemonDetailsDialog({
  pokemon,
  open,
  onClose,
}: PokemonDetailsDialogProps) {
  const { id, name, imageUrl } = pokemon

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['pokemon', 'detail', id],
    queryFn: ({ signal }) => fetchPokemonDetails(id, signal),
    enabled: open,
  })

  let content: ReactNode
  if (isPending) {
    content = (
      <div className="flex justify-center py-4">
        <CircularProgress aria-label={`Loading ${name} details`} />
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
        Failed to load details. {error.message}
      </Alert>
    )
  } else {
    content = <DetailsList details={data} />
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby={TITLE_ID}
      fullWidth
      maxWidth="xs"
    >
      {/* pr-14 keeps a long name clear of the close button. */}
      <DialogTitle id={TITLE_ID} className="pr-14!">
        {capitalize(name)}{' '}
        <span className="text-slate-500 dark:text-slate-400">#{id}</span>
      </DialogTitle>
      <IconButton
        aria-label="Close"
        onClick={onClose}
        className="absolute! top-2 right-2"
      >
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </IconButton>
      <DialogContent className="flex flex-col gap-4">
        {/* key resets the image state when another pokemon opens. */}
        <DialogImage key={id} name={name} imageUrl={imageUrl} />
        {content}
      </DialogContent>
    </Dialog>
  )
}

function DialogImage({ name, imageUrl }: { name: string; imageUrl: string }) {
  const [failed, setFailed] = useState(false)
  // No image is better than an empty frame.
  if (failed) return null
  return (
    <div className="aspect-square w-full rounded bg-slate-100 dark:bg-slate-900">
      <img
        src={imageUrl}
        alt={name}
        className="h-full w-full object-contain p-4"
        onError={() => setFailed(true)}
      />
    </div>
  )
}

function DetailsList({ details }: { details: PokemonDetails }) {
  const { heightM, weightKg, baseExperience, types, abilities } = details

  // Each row is shown only when it has a value.
  const rows: { label: string; value: ReactNode }[] = []
  if (types.length > 0) {
    rows.push({
      label: 'Types',
      value: (
        <span className="flex flex-wrap gap-1">
          {types.map((type) => (
            <Chip key={type} label={formatName(type)} size="small" />
          ))}
        </span>
      ),
    })
  }
  if (heightM !== undefined) {
    rows.push({ label: 'Height', value: `${heightM} m` })
  }
  if (weightKg !== undefined) {
    rows.push({ label: 'Weight', value: `${weightKg} kg` })
  }
  if (abilities.length > 0) {
    rows.push({
      label: 'Abilities',
      value: abilities
        .map((a) => formatName(a.name) + (a.hidden ? ' (hidden)' : ''))
        .join(', '),
    })
  }
  if (baseExperience !== undefined) {
    rows.push({ label: 'Base experience', value: baseExperience })
  }

  return (
    <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2">
      {rows.map(({ label, value }) => (
        <div key={label} className="contents">
          <dt className="font-semibold">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
