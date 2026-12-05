import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {rng, rainTime, T} from '../util';
import {mix} from './common';
const N = 7000, BOX = {x: 18, y: 12, z: 22};
export const Rain: React.FC = () => {
  const f = useCurrentFrame();
  const ref = useRef<THREE.InstancedMesh>(null);
  const d = useMemo(() => { const r = rng(3); return Array.from({length: N}, () => [r() * BOX.x - BOX.x / 2, r() * BOX.y, r() * BOX.z - BOX.z + 6, 9 + r() * 5, r()]); }, []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({color: '#a9c4e6', transparent: true, opacity: .18, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false}), []);
  const geo = useMemo(() => new THREE.BoxGeometry(.006, .45, .006), []);
  const frozen = f >= T.freeze + 10 && f < T.unfreeze; const {gold, red} = mix(f);
  useLayoutEffect(() => {
    const rt = rainTime(f) / 30; const m = new THREE.Matrix4(); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, .12));
    const s = frozen ? new THREE.Vector3(2, .03, 2) : new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < N; i++) { const [x, y0, z, v] = d[i]; const y = ((y0 - rt * v) % BOX.y + BOX.y) % BOX.y - .5;
      m.compose(new THREE.Vector3(x + y * .12, y, z), q, s); ref.current!.setMatrixAt(i, m); }
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [f, frozen]);
  mat.color.set('#a9c4e6').lerp(new THREE.Color('#ffd27a'), gold).lerp(new THREE.Color('#ff9070'), red);
  mat.opacity = frozen ? .9 : .18; if (frozen) mat.color.multiplyScalar(3);
  return <instancedMesh ref={ref} args={[geo, mat, N]} frustumCulled={false} visible={f < T.flash} />;
};
