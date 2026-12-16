
import Layout from './Layout'
import ParticleCanvas from '../features/particles/components/ParticleCanvas'

function App() {
  return (
    <Layout>
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden">
        <ParticleCanvas />
      </section>
    </Layout>
  )
}

export default App
