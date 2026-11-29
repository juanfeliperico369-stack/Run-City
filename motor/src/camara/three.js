/* Motor City 6 · camara/three.js — aplica la pose de la cámara única (camara/camara.js) a una THREE.PerspectiveCamera.
   Sin importar Three: recibe la cámara del juego. El fov de Three es vertical y en grados. */
export function aplicarPose(camara, pose, { cerca = 0.3, lejos = 2000, marco = null } = {}) {
  if (marco) pose = marco.pose(pose);
  camara.position.set(pose.ojo.x, pose.ojo.y, pose.ojo.z);
  const arriba = pose.arriba || {x:0,y:1,z:0};
  camara.up.set(arriba.x, arriba.y, arriba.z);
  camara.lookAt(pose.blanco.x, pose.blanco.y, pose.blanco.z);
  const fov = pose.fov * 180 / Math.PI;
  if (Math.abs(camara.fov - fov) > 1e-4 || camara.near !== cerca || camara.far !== lejos) { camara.fov = fov; camara.near = cerca; camara.far = lejos; camara.updateProjectionMatrix(); }
}
