import {
  BoxGeometry,
  CylinderGeometry,
  ConeGeometry,
  SphereGeometry,
  PlaneGeometry,
  ShapeGeometry,
  ExtrudeGeometry,
  Shape,
} from 'three';

// Shared geometry singletons. Components must not dispose or mutate these.
export const boxGeometry = new BoxGeometry(1, 1, 1);
export const cylinderGeometry = new CylinderGeometry(1, 1, 1, 16);
export const coneGeometry = new ConeGeometry(1, 1, 16);
export const sphereGeometry = new SphereGeometry(1, 16, 12);
export const planeGeometry = new PlaneGeometry(1, 1);
// Four-sided cone (square pyramid), unit radius to the corners, rotated so its
// faces line up with the X and Z axes. Used for pagoda roofs.
export const pyramidGeometry = new ConeGeometry(Math.SQRT1_2 * 2, 1, 4).rotateY(Math.PI / 4);
// Upper half of a unit sphere (dome).
export const hemisphereGeometry = new SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);

// Downward-pointing flag triangle in the XY plane (width 1, height 1, top edge at y=0).
export const triangleGeometry = new ShapeGeometry(
  new Shape().moveTo(-0.5, 0).lineTo(0.5, 0).lineTo(0, -1).closePath(),
);

// Five-pointed star, outer radius 1, thin extrusion along Z.
const starShape = new Shape();
for (let i = 0; i < 10; i++) {
  const r = i % 2 === 0 ? 1 : 0.45;
  const a = Math.PI / 2 + (i * Math.PI) / 5;
  if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
}
starShape.closePath();
export const starGeometry = new ExtrudeGeometry(starShape, { depth: 0.25, bevelEnabled: false })
  .translate(0, 0, -0.125);
