import { useState, lazy, Suspense } from 'react';
import ScrollController from './components/ScrollController.jsx';
import Chrome from './components/Chrome.jsx';
import Nav from './components/Nav.jsx';
import Cursor from './components/Cursor.jsx';
import Preloader from './components/Preloader.jsx';
import Hero from './components/overlays/Hero.jsx';
import Tribute from './components/overlays/Tribute.jsx';
import Dive from './components/overlays/Dive.jsx';
import BigScreen from './components/overlays/BigScreen.jsx';
import Exploded from './components/overlays/Exploded.jsx';
import Footer from './components/overlays/Footer.jsx';

// WebGL loads lazily so first paint never blocks on three.js
const Scene = lazy(() => import('./components/Scene.jsx'));

export default function App() {
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      <ScrollController>
        <div className="stage">
          <Chrome />
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
          <Hero loaded={loaded} />
          <Tribute />
          <Dive />
          <BigScreen />
          <Exploded />
          <Footer />
        </div>
      </ScrollController>
      <Nav loaded={loaded} />
      <Cursor />
      <Preloader onDone={() => setLoaded(true)} />
    </>
  );
}
