import Layout from './Layout'
import Hero from '../features/sections/hero/Hero'
import ParticleTest from '../features/sections/particle-test/ParticleTest'
import LoadingTest from '../features/sections/loading-test/LoadingTest'

function App() {
  return (
    <Layout>
      <Hero />
      <ParticleTest />
      <LoadingTest />
    </Layout>
  )
}

export default App
