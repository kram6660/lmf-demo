import React, {useLayoutEffect, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import {T, lerp} from './util';

const VS = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS = `precision highp float;
uniform vec2 res;uniform float t,red,gold,flash;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<6;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/res; vec2 q=uv; q.x*=res.x/res.y;
 vec2 w=vec2(fbm(q*2.+vec2(0.,t*.05)),fbm(q*2.+vec2(5.2,1.3)-t*.04));
 float c=fbm(q*1.6+w*1.8+vec2(t*.02,0.));
 // night palette
 vec3 night=mix(vec3(.015,.025,.05),vec3(.09,.15,.22),smoothstep(.35,.85,c));
 float moon=exp(-length((uv-vec2(.62,.78))*vec2(1.,1.6))*5.);
 night+=vec3(.55,.62,.7)*moon*.35*(.6+.4*c);
 // gold ritual palette
 vec3 g=mix(vec3(.06,.035,.01),vec3(.85,.55,.18),smoothstep(.4,.95,c));
 g+=vec3(1.,.8,.4)*exp(-length((uv-vec2(.5,.6))*vec2(1.,1.4))*3.2)*.6;
 // red climax palette
 vec3 r=mix(vec3(.12,.0,.01),vec3(.95,.18,.08),smoothstep(.3,.9,c));
 r+=vec3(1.,.5,.2)*exp(-(1.-uv.y)*4.)*.25;
 vec3 col=mix(night,g,gold); col=mix(col,r,red);
 // vertical light shaft
 col+=vec3(1.,.85,.5)*gold*.25*exp(-abs(uv.x-.5)*9.)*smoothstep(.2,1.,uv.y);
 // vignette + grain
 col*=1.-.55*pow(length((uv-.5)*vec2(1.1,.8)),2.);
 col+= (h(gl_FragCoord.xy+fract(t)*91.)-.5)*.05;
 col=mix(col,vec3(1.),flash);
 gl_FragColor=vec4(col,1.);
}`;

export const ShaderBG: React.FC = () => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<any>(null);
  useLayoutEffect(() => {
    const cv = ref.current!;
    if (!st.current) {
      const gl = cv.getContext('webgl', {preserveDrawingBuffer: true, antialias: false})!;
      const mk = (ty: number, src: string) => { const s = gl.createShader(ty)!; gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader'); return s; };
      const pr = gl.createProgram()!; gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(pr); gl.useProgram(pr);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      st.current = {gl, u: (n: string) => gl.getUniformLocation(pr, n)};
    }
    const {gl, u} = st.current;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(u('res'), cv.width, cv.height);
    gl.uniform1f(u('t'), f / 30);
    const gold = lerp(f, [T.freeze, T.freeze + 20, T.unfreeze, T.unfreeze + 25], [0, 1, 1, 0]);
    const red = lerp(f, [T.red - 4, T.red + 6, T.flash, T.title + 10], [0, 1, 1, 0]);
    const flash = lerp(f, [T.flash - 4, T.flash, T.title + 8], [0, 1, 0]) + lerp(f, [T.red - 3, T.red, T.red + 8], [0, .9, 0]);
    gl.uniform1f(u('gold'), gold); gl.uniform1f(u('red'), red); gl.uniform1f(u('flash'), Math.min(flash, 1));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }, [f]);
  return <canvas ref={ref} width={540} height={960} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />;
};
