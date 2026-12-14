import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Skeleton from '@mui/material/Skeleton'

export function PokemonCardSkeleton() {
  return (
    <Card className="h-full" data-testid="pokemon-card-skeleton">
      <Skeleton
        variant="rectangular"
        className="aspect-square h-auto! w-full"
      />
      <CardContent className="py-3!">
        <Skeleton variant="text" className="mx-auto w-2/3" />
        <Skeleton variant="text" className="mx-auto w-1/4" />
      </CardContent>
    </Card>
  )
}
