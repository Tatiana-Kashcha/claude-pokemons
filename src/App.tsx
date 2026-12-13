import { PokemonCatalog } from './components/PokemonCatalog'
import { ThemeToggle } from './components/ThemeToggle'

function App() {
  return (
    <main className="min-h-screen bg-slate-200 dark:bg-slate-800">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 p-4">
        <header className="relative">
          <h1 className="text-center text-4xl font-bold text-slate-500 dark:text-slate-300">
            Pokemon
          </h1>
          <div className="absolute top-1/2 right-0 -translate-y-1/2">
            <ThemeToggle />
          </div>
        </header>
        <PokemonCatalog />
      </div>
    </main>
  )
}

export default App
