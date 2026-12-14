import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import CardContent from '@mui/material/CardContent'
import CardMedia from '@mui/material/CardMedia'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import type { PokemonListItem } from '../api/pokemon'
import { capitalize } from '../utils/format'

type ImageStatus = 'loading' | 'loaded' | 'error'

interface PokemonCardProps extends PokemonListItem {
  onClick: () => void
}

export function PokemonCard({ id, name, imageUrl, onClick }: PokemonCardProps) {
  const [imageStatus, setImageStatus] = useState<ImageStatus>('loading')

  // An image from the browser cache can finish loading before React
  // attaches onLoad, so check its state when the element mounts.
  const checkCachedImage = (img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) {
      setImageStatus('loaded')
    }
  }

  return (
    <Card className="h-full transition duration-200 hover:-translate-y-1 hover:shadow-lg has-[:focus-visible]:-translate-y-1 has-[:focus-visible]:shadow-lg">
      <CardActionArea className="h-full" onClick={onClick}>
        {imageStatus === 'error' ? (
          <div className="flex aspect-square items-center justify-center bg-slate-100 text-sm text-slate-400 dark:bg-slate-900 dark:text-slate-600">
            No image
          </div>
        ) : (
          <div className="relative aspect-square bg-slate-100 dark:bg-slate-900">
            {imageStatus === 'loading' && (
              <div
                className="absolute inset-0 flex items-center justify-center"
                data-testid="pokemon-image-loader"
              >
                <CircularProgress size={32} aria-label={`Loading ${name}`} />
              </div>
            )}
            <CardMedia
              component="img"
              ref={checkCachedImage}
              image={imageUrl}
              alt={name}
              loading="lazy"
              onLoad={() => setImageStatus('loaded')}
              onError={() => setImageStatus('error')}
              className={`h-full w-full object-contain p-2 transition-opacity duration-300 ${
                imageStatus === 'loaded' ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        )}
        <CardContent className="py-3!">
          <Typography
            variant="subtitle1"
            component="h2"
            className="text-center font-semibold!"
          >
            {capitalize(name)}
          </Typography>
          <Typography
            variant="body2"
            className="text-center text-slate-500 dark:text-slate-400"
          >
            #{id}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}
