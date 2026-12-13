export const API_BASE = 'https://pokeapi.co/api/v2'
export const PAGE_SIZE = 20

const ARTWORK_BASE =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork'

interface NamedApiResource {
  name: string
  url: string
}

interface PokemonListResponse {
  count: number
  next: string | null
  previous: string | null
  results: NamedApiResource[]
}

export interface PokemonListItem {
  id: number
  name: string
  imageUrl: string
}

export interface PokemonPage {
  count: number
  items: PokemonListItem[]
}

function getIdFromUrl(url: string): number {
  const match = /\/pokemon\/(\d+)\/?$/.exec(url)
  if (!match) {
    throw new Error(`Cannot read pokemon id from URL: ${url}`)
  }
  return Number(match[1])
}

function toListItem({ name, url }: NamedApiResource): PokemonListItem {
  const id = getIdFromUrl(url)
  return { id, name, imageUrl: `${ARTWORK_BASE}/${id}.png` }
}

async function fetchPokemonList(
  limit: number,
  offset: number,
  signal?: AbortSignal,
): Promise<PokemonListResponse> {
  const res = await fetch(
    `${API_BASE}/pokemon?limit=${limit}&offset=${offset}`,
    { signal },
  )
  if (!res.ok) {
    throw new Error(`PokeAPI request failed: ${res.status} ${res.statusText}`)
  }
  return (await res.json()) as PokemonListResponse
}

export async function fetchPokemonPage(
  page: number,
  signal?: AbortSignal,
): Promise<PokemonPage> {
  const offset = (page - 1) * PAGE_SIZE
  const data = await fetchPokemonList(PAGE_SIZE, offset, signal)
  return { count: data.count, items: data.results.map(toListItem) }
}

// PokeAPI has no partial name search, so the search filters this list
// in the browser. The first request only reads the total count.
export async function fetchAllPokemon(
  signal?: AbortSignal,
): Promise<PokemonListItem[]> {
  const { count } = await fetchPokemonList(1, 0, signal)
  const data = await fetchPokemonList(count, 0, signal)
  return data.results.map(toListItem)
}

interface PokemonDetailsResponse {
  height: number | null
  weight: number | null
  base_experience: number | null
  types: { type: NamedApiResource }[]
  abilities: { ability: NamedApiResource; is_hidden: boolean }[]
}

export interface PokemonAbility {
  name: string
  hidden: boolean
}

// Optional fields are left out when the API has no value for them.
export interface PokemonDetails {
  heightM?: number
  weightKg?: number
  baseExperience?: number
  types: string[]
  abilities: PokemonAbility[]
}

function toNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

export async function fetchPokemonDetails(
  id: number,
  signal?: AbortSignal,
): Promise<PokemonDetails> {
  const res = await fetch(`${API_BASE}/pokemon/${id}`, { signal })
  if (!res.ok) {
    throw new Error(`PokeAPI request failed: ${res.status} ${res.statusText}`)
  }
  const data = (await res.json()) as PokemonDetailsResponse
  const height = toNumber(data.height)
  const weight = toNumber(data.weight)
  return {
    // The API gives height in decimetres and weight in hectograms.
    heightM: height === undefined ? undefined : height / 10,
    weightKg: weight === undefined ? undefined : weight / 10,
    baseExperience: toNumber(data.base_experience),
    types: (data.types ?? [])
      .map(({ type }) => type?.name)
      .filter((name): name is string => Boolean(name)),
    abilities: (data.abilities ?? [])
      .filter(({ ability }) => Boolean(ability?.name))
      .map(({ ability, is_hidden }) => ({
        name: ability.name,
        hidden: is_hidden === true,
      })),
  }
}
