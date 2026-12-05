import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {mix} from './common';
const FS = `varying vec3 vP;uniform float t,red,gold;
float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<6;i++){v+=a*n(p);p=p*2.02+vec3(1.7,9.2,3.1);a*=.5;}return v;}
void main(){vec3 d=normalize(vP);float y=d.y;
 vec3 q=d*3.+vec3(t*.03,0.,t*.02);vec3 w=vec3(fbm(q),fbm(q+5.2),fbm(q+9.1));float c=fbm(q+w*1.6);
 vec3 night=mix(vec3(.004,.008,.018),vec3(.05,.08,.13),smoothstep(.4,.8,c))*smoothstep(-.1,.4,y+.2);
 float moon=pow(max(dot(d,normalize(vec3(.35,.35,-1.))),0.),40.);night+=vec3(.5,.6,.75)*moon*(.4+.6*c)*1.4;
 vec3 g=mix(vec3(.05,.025,.0),vec3(.45,.26,.08),smoothstep(.45,.9,c));g*=smoothstep(-.2,.5,y+.1);
 vec3 r=mix(vec3(.08,0.,.0),vec3(.9,.13,.04),smoothstep(.35,.85,c));r+=vec3(1.,.3,.1)*pow(1.-abs(y),6.)*.6;
 vec3 col=mix(night,g,gold);col=mix(col,r,red);gl_FragColor=vec4(col,1.);}`;
const VS = `varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
export const Sky: React.FC = () => {
  const f = useCurrentFrame();
  const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: VS, fragmentShader: FS, side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {t: {value: 0}, red: {value: 0}, gold: {value: 0}}}), []);
  const m = mix(f); mat.uniforms.t.value = f / 30; mat.uniforms.red.value = m.red; mat.uniforms.gold.value = m.gold;
  return <mesh material={mat} renderOrder={-1}><sphereGeometry args={[400, 48, 24]} /></mesh>;
};
