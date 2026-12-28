// Both paths shade the river from the same phase and perspective-corrected UVs.
// Ordinary vertex colors (including captions) bypass the water material.
module.exports={
  glsl:'vec3 shade(vec3 c){'+
    'if(c.r>=0.)return c;float t=-c.r-1.;float z=1./(.14+c.b);float x=(c.g-.5)*z;'+
    'float r=sin(z*48.+t*4.+sin(x*27.+t*2.))*sin(x*16.+cos(z*22.+t*2.));'+
    'float sun=1.-smoothstep(.02,.21,abs(x-.22+.1*r));'+
    'vec3 sea=mix(vec3(.32,.73,.82),vec3(.02,.28,.49),c.b);'+
    'sea+=vec3(.12,.24,.20)*smoothstep(.55,.98,r);'+
    'return mix(sea,vec3(1.,.82,.50),sun*(.34+.56*smoothstep(-.4,.8,r)));}',
  wgsl:'fn shade(c:vec3f)->vec3f{'+
    'if(c.r>=0.0){return c;}let t= -c.r - 1.0;let z=1.0/(0.14+c.b);let x=(c.g - 0.5)*z;'+
    'let r=sin(z*48.0+t*4.0+sin(x*27.0+t*2.0))*sin(x*16.0+cos(z*22.0+t*2.0));'+
    'let sun=1.0 - smoothstep(0.02,0.21,abs(x - 0.22+0.1*r));'+
    'var sea=mix(vec3f(0.32,0.73,0.82),vec3f(0.02,0.28,0.49),c.b);'+
    'sea+=vec3f(0.12,0.24,0.20)*smoothstep(0.55,0.98,r);'+
    'return mix(sea,vec3f(1.0,0.82,0.50),sun*(0.34+0.56*smoothstep(-0.4,0.8,r)));}'
}
