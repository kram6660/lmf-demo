import {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';

const Grade = {
  uniforms: {tDiffuse: {value: null}, ca: {value: .001}, t: {value: 0}},
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform sampler2D tDiffuse;uniform float ca,t;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 d=(vUv-.5);float r=length(d);vec2 o=d*ca*(1.+r*2.);
   vec3 c=vec3(texture2D(tDiffuse,vUv+o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-o).b);
   c*=1.-smoothstep(.35,.95,r*1.15)*.75; c+=(h(vUv*1000.+t)-.5)*.06; gl_FragColor=vec4(c,1.);}`,
};

export const Post: React.FC<{ca: number; frame: number}> = ({ca, frame}) => {
  const {gl, scene, camera, size} = useThree();
  const comp = useMemo(() => {
    const c = new EffectComposer(gl); c.setPixelRatio(1); c.setSize(size.width, size.height);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), .75, .55, .9));
    c.addPass(new OutputPass());
    const g = new ShaderPass(Grade); c.addPass(g); (c as any).grade = g; return c;
  }, [gl, scene, camera, size.width, size.height]);
  useLayoutEffect(() => { (comp as any).grade.uniforms.ca.value = ca; (comp as any).grade.uniforms.t.value = frame % 97; }, [ca, frame, comp]);
  useFrame(() => { comp.render(); }, 1);
  return null;
};
