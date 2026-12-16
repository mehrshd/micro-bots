
import Layout from './Layout'
import ParticleCanvas from '../features/particles/components/ParticleCanvas'

function App() {
  return (
    <Layout>
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden">
        <ParticleCanvas />

        <h1 className="relative z-10 text-6xl font-bold tracking-tight">
          Micro Bots
        </h1>
      </section>
    </Layout>
  )
}

export default App
