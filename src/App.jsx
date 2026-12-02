import { Canvas } from '@react-three/fiber';
import { useContextBridge } from '@react-three/drei';
import { WorldProvider, WorldContext, useWorld } from './state/WorldStore.jsx';
import PhotoModal from './components/ui/PhotoModal.jsx';
import MessageModal from './components/ui/MessageModal.jsx';
import CelebrationModal from './components/ui/CelebrationModal.jsx';
import CelebrationOverlay from './components/ui/CelebrationOverlay.jsx';
import Prompt from './components/ui/Prompt.jsx';
import StartScreen from './components/ui/StartScreen.jsx';
import ZoneBanner from './components/ui/ZoneBanner.jsx';
import MusicToggle from './components/ui/MusicToggle.jsx';
import CameraControls from './components/ui/CameraControls.jsx';
import Scene from './components/world/Scene.jsx';

// R3F renders in its own reconciler, so React DOM contexts are not visible
// inside <Canvas>. useContextBridge (called OUTSIDE the Canvas) re-provides
// WorldContext inside it, so useWorld() works in both DOM UI and the Scene.
function CanvasWithWorld() {
  const ContextBridge = useContextBridge(WorldContext);
  return (
    <Canvas
      dpr={[1, 2]}
      shadows
      camera={{ position: [0, 6, 12], fov: 55 }}
      style={{ position: 'fixed', inset: 0 }}
    >
      <ContextBridge>
        <Scene />
      </ContextBridge>
    </Canvas>
  );
}

function Modals() {
  const { state, dispatch } = useWorld();
  const modal = state.activeModal;
  if (state.celebrationModalOpen) {
    return <CelebrationModal onClose={() => dispatch({ type: 'CLOSE_CELEBRATION_MODAL' })} />;
  }
  if (!modal) return null;
  const close = () => dispatch({ type: 'CLOSE_MODAL' });
  if (modal.type === 'photo') {
    return <PhotoModal key={modal.photo?.src} photo={modal.photo} onClose={close} />;
  }
  if (modal.type === 'message') {
    return <MessageModal title={modal.title} body={modal.body} onClose={close} />;
  }
  return null;
}

export default function App() {
  return (
    <WorldProvider>
      <CanvasWithWorld />
      <Modals />
      <CelebrationOverlay />
      <Prompt />
      <ZoneBanner />
      <MusicToggle />
      <CameraControls />
      <StartScreen />
    </WorldProvider>
  );
}
