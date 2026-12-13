import { PokemonCatalog } from './components/PokemonCatalog'

function App() {
  return (
    <main className="min-h-screen bg-slate-200">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 p-4">
        <h1 className="text-center text-4xl font-bold text-slate-500">
          Pokemon
        </h1>
        <PokemonCatalog />
      </div>
    </main>
  )
}

export default App
