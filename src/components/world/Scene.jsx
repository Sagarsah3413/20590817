import Lighting from './Lighting.jsx';
import Ground from './Ground.jsx';
import BrickPath from './BrickPath.jsx';
import CourtyardBuildings from './CourtyardBuildings.jsx';
import Pagoda from './Pagoda.jsx';
import Stupa from './Stupa.jsx';
import ZoneAEntrance from './zones/ZoneAEntrance.jsx';
import ZoneBMemoryCorner from './zones/ZoneBMemoryCorner.jsx';
import ZoneCMessageCorner from './zones/ZoneCMessageCorner.jsx';
import ZoneDBirthdayCorner from './zones/ZoneDBirthdayCorner.jsx';
import Trees from './decor/Trees.jsx';
import Benches from './decor/Benches.jsx';
import Lanterns from './decor/Lanterns.jsx';
import FlowerPots from './decor/FlowerPots.jsx';
import { treePositions, benches, lanternPositions, flowerPotPositions } from '../../data/decorLayout.js';
import Player from '../player/Player.jsx';
import FollowCamera from '../player/FollowCamera.jsx';
import InteractionSystem from '../systems/InteractionSystem.jsx';

import ZoneTracker from './ZoneTracker.jsx';
import Confetti from './Confetti.jsx';
import AmbientLife from './AmbientLife.jsx';
import CourtyardFox from './CourtyardFox.jsx';
import CourtyardBird from './CourtyardBird.jsx';
import InteractiveGiftBoxes from './InteractiveGiftBoxes.jsx';
import SkyExpansion from './SkyExpansion.jsx';
import { useWorld } from '../../state/WorldStore.jsx';
import { cakePosition } from './zones/ZoneDBirthdayCorner.jsx';

export default function Scene() {
  const { state } = useWorld();
  return (
    <>
      <Lighting />
      <SkyExpansion />
      <Ground />
      <BrickPath />
      <CourtyardBuildings />
      <Pagoda />
      <Stupa />
      <ZoneAEntrance />
      <ZoneBMemoryCorner />
      <ZoneCMessageCorner />
      <ZoneDBirthdayCorner />
      <Trees positions={treePositions} />
      <Benches benches={benches} />
      <Lanterns positions={lanternPositions} />
      <FlowerPots positions={flowerPotPositions} />
      <InteractiveGiftBoxes />
      <AmbientLife />
      <CourtyardFox />
      <CourtyardBird />
      <Player />
      <FollowCamera />
      <InteractionSystem />
      <ZoneTracker />
      {state.celebrationStarted && <Confetti position={cakePosition} />}
    </>
  );
}
