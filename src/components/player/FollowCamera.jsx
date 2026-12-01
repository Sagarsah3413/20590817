import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import { playerRef } from "../../state/playerRef.js";
import { smoothStep } from "../../systems/camera.js";

const BACK_DISTANCE = 6;
const HEIGHT = 4;
const LOOK_HEIGHT = 1;
const SMOOTHING = 5;

export default function FollowCamera() {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const lookAt = useRef(new Vector3());
  const initialized = useRef(false);

  // Keep aspect ratio correct on resize.
  useEffect(() => {
    if (camera.isPerspectiveCamera) {
      camera.aspect = size.width / size.height;
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);

  useFrame((_, delta) => {
    const p = playerRef.position;
    // Fixed yaw (looks toward -Z): the camera does not swing when the player
    // turns, so camera-relative controls stay stable.
    const idealX = p.x;
    const idealY = p.y + HEIGHT;
    const idealZ = p.z + BACK_DISTANCE;
    const targetY = p.y + LOOK_HEIGHT;

    const dt = Math.min(delta, 0.1);
    if (!initialized.current) {
      camera.position.set(idealX, idealY, idealZ);
      lookAt.current.set(p.x, targetY, p.z);
      initialized.current = true;
    } else {
      camera.position.x = smoothStep(camera.position.x, idealX, SMOOTHING, dt);
      camera.position.y = smoothStep(camera.position.y, idealY, SMOOTHING, dt);
      camera.position.z = smoothStep(camera.position.z, idealZ, SMOOTHING, dt);
      lookAt.current.x = smoothStep(lookAt.current.x, p.x, SMOOTHING, dt);
      lookAt.current.y = smoothStep(lookAt.current.y, targetY, SMOOTHING, dt);
      lookAt.current.z = smoothStep(lookAt.current.z, p.z, SMOOTHING, dt);
    }
    camera.lookAt(lookAt.current);
  });

  return null;
}
