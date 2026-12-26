import { createForm, loadCorgi, loadMap } from './particleForms.js';

const vertex = `
precision highp float;
attribute vec4 posA, posB, dyeA, dyeB, seed;
uniform vec2 screen, origin, aim, cursor, forms;
uniform float scale, time, transition, exposure, pointScale, scatter, force, field;
varying vec3 color;
varying float softness;
const float tau = 6.2831853;
mat2 rotate(float a) {
  float c=cos(a), s=sin(a);
  return mat2(c,s,-s,c);
}

vec3 shape(vec3 p, float kind) {
  if (kind<.5) {
    float wing = (.36+.35*sin(time*2.03+p.y*.74)+.07*sin(time*4.06-p.y)) * smoothstep(.02,.25,abs(p.x));
    p.xz = rotate(sign(p.x)*wing)*p.xz;
    p.y += .012*sin(13.*p.x+time*2.6)*abs(p.x);
    p.yz = rotate(-.31+.12*cos(time*.79)+aim.y*.25)*p.yz;
    p.xz = rotate(-.28+.07*cos(.68*time)+aim.x*.31)*p.xz;
    p.xy = rotate(-.23 + .05*sin(time*.63) + aim.x*.08)*p.xy;
    p.xy *= mix(.97,.88,smoothstep(2.45,3.1,screen.x/scale));
    p.y -= .048;
  } else if (kind<1.5) {
    p.xz = rotate(.13*time-.62+aim.x*.55)*p.xz;
    p.yz = rotate(.26+.14*sin(time*.71)+aim.y*.4)*p.yz;
    p.xy = rotate(-.25)*p.xy;
  } else if (kind<2.5) {
    p.yz = rotate(.46*sin(time*.76)+aim.y*.45)*p.yz;
    p.xz = rotate(.16+.48*sin(time*.6)+aim.x*.5)*p.xz;
    p.xy = rotate(.69+.1*cos(.4*time))*p.xy;
  } else {
    // Give the seated silhouette more room to fill narrow screens.
    p.xy *= mix(1.15,1.05,smoothstep(2.45,3.1,screen.x/scale));
    p.y += .03;
    float head = smoothstep(-.15,.23,p.y) * (1.-smoothstep(.02,.52,p.x));
    vec2 neck = vec2(-.28,.04);
    p.xy = neck + rotate(head*(.038*sin(time*1.3)-aim.x*.13))*(p.xy-neck);
    p.y += .018*sin(time*1.8)*(p.y+.84);
    p.yz = rotate(-aim.y*.14*head)*p.yz;
    p.xz = rotate(.11*sin(time*.69)-.11*aim.x)*p.xz;
  }
  return p;
}

void main() {
  vec3 p;
  float size, lum;
  float phase = seed.x*tau;
  float wave = sin(time*(.8+seed.w*2.)+phase);
  float pulse = .78+.22*wave;
  float glow = step(.937,seed.z);
  if (field>.5) {
    // Curved streams cross the entire stage at different depths.
    float q = fract(seed.y + time*(.018+seed.z*.004));
    float width = .032 + .18*seed.w*seed.w;
    float x = (q-.5)*max(6.6,1.3*screen.x/scale);
    float y = -.61 + .22*x + .25*sin(1.67*x+.52*time+seed.x*.6) + .16*sin(3.*x-time*.37);
    float f = floor(seed.x*11.)/11.;
    y += .18*sin(1.52*x+.35*time+f*4.) + (seed.z-.5)*width;
    p = vec3(x,y,seed.w-.5);
    p.xy += aim*.08*p.z;
    color = mix(vec3(.12,.22,.96),vec3(.10,.59,1.),seed.z);
    size = 1.26+1.88*seed.w;
    lum = (.18+.97*seed.x)*(.62+.38*sin(x*3.1+time+phase*.2))*smoothstep(.46,1.6,abs(x));
    lum *= smoothstep(-1.15,-.65,y);
    glow = 0.;
    if(seed.x<.35) {
      // Near and far stars
      p.xy = (vec2(seed.y,seed.z)*1.35-.675)*screen/scale + (screen*.5-origin)/scale;
      p.xy += .08*vec2(sin(time*.25+phase*3.),cos(time*.31+seed.y*31.)) + aim*.1*(seed.w-.5);
      color = mix(vec3(.15,.33,1.),vec3(.8,.93,1.),seed.w);
      size = .8+seed.w*seed.w*2.;
      lum = .05+.66*pow(seed.w,6.)*pulse;
      glow = step(.998,seed.w)*2.;
    } else if(seed.x>.77) {
      // A wake following the wings
      float a = tau*seed.y;
      float r = .55 + seed.w * (1.13+wave*.08);
      p = vec3(r*cos(a),r*sin(a)*.8,seed.z-.5);
      p.xy = rotate(time*.038+seed.w*.6)*p.xy;
      p.xy += .14*vec2(wave,sin(time*.77+seed.z*20.));
      color = mix(vec3(.07,.32,1.),vec3(.42,.8,1.),seed.y);
      lum = (.34+1.14*pow(seed.z,6.))*(1.-seed.w)*pulse;
      size = 1.75 + seed.w*seed.w*4.;
    }
  } else {
    float t = smoothstep(0.,1.,clamp(transition*1.42-.42*seed.x,0.,1.));
    p = shape(posB.xyz,forms.y);
    if (transition < 1.) p = mix(shape(posA.xyz,forms.x),p,t);
    float burst = 4.*t*(1.-t);
    float spread = burst + scatter;
    p.xy = rotate((seed.y-.5)*spread*2.5)*p.xy;
    p += spread*vec3((seed.x-.52)*2.35,(seed.z-.52)*1.72,(seed.w-.5)*2.);
    p.y += .022*sin(time*1.17);
    p.xy += aim*.055;
    vec4 dye = mix(dyeA,dyeB,t);
    color = dye.rgb;
    size = dye.w*1.33;
    lum = mix(posA.w,posB.w,t)*pulse*(1.-.50*burst);
    float kind = mix(forms.x,forms.y,t);
    if (kind>.5 && kind<2.5) lum *= smoothstep(-.54,.2,p.z)*.81+.19;
    float sweep = abs(p.x+.29*p.y - (mod(.43*time,3.25)-1.64));
    lum *= 1.+1.1*exp(-17.*sweep);
    if (kind>=2.5) {
      glow = step(.983,seed.z);
      lum *= .91;
      if (seed.y>.9989 && lum>.36) glow = 2.;
    }
    if (glow==1.) {
      size *= 8.;
      lum *= .11;
    }
  }
  if (glow==2.) {
    size = (9.+6.*wave)*mix(1.,.78,field);
    lum = (1.1+wave)*mix(1.,.52,field);
    color = mix(color,vec3(1.,.91,.63),.45);
  }
  float depth = 3.9/(3.9-p.z*.82);
  vec2 point = p.xy*depth;
  vec2 delta = point-cursor;
  float touch = exp(-14.*dot(delta,delta))*force;
  point += touch*(-delta*.26+vec2(cos(phase),sin(phase))*.045);
  color += vec3(.24,.35,.42)*touch;
  color *= lum*exposure*depth;
  vec2 screenPos = (origin+point*scale)/screen;
  gl_Position = vec4(screenPos*2.-1.,0.,1.);
  gl_PointSize = clamp(size*depth*pointScale,1.,40.);
  softness = glow;
}`;

const fragment = `
precision mediump float;
varying vec3 color;
varying float softness;
void main(){
  vec2 p = 2.*gl_PointCoord-1.;
  float f = max(0.,1.-dot(p,p));
  float level = mix(f*f, pow(f,5.),min(softness,1.));
  if (softness>1.5) {
    vec2 d = abs(p);
    level = f*f*(.18+exp(-25.*min(d.x,d.y))+.7*exp(-10.*length(d)));
  }
  vec3 light = color*level;
  gl_FragColor = vec4(light,max(light.r,max(light.g,light.b)));
}`;

function programFor(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  return program;
}

export function createStage(canvas) {
  const gl = canvas.getContext('webgl', {alpha:true, antialias:false, depth:false, powerPreference:'low-power'});
  if (!gl) return null;
  const program = programFor(gl);
  const small = canvas.clientWidth < 750;
  const count = small ? 38800 : 86500;
  let drawing = count;
  let slowFrames = 0;
  let targetScale;
  const attributes = {};
  const uniforms = {};
  for (const name of ['posA','posB','dyeA','dyeB','seed']) attributes[name] = gl.getAttribLocation(program,name);
  for (const name of ['screen','origin','aim','cursor','forms','scale','time','transition','exposure','pointScale','scatter','force','field']) {
    uniforms[name] = gl.getUniformLocation(program,name);
  }
  function buffer(values) {
    const handle = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,handle);
    gl.bufferData(gl.ARRAY_BUFFER,values,gl.STATIC_DRAW);
    return handle;
  }
  function attribute(name, stride, offset) {
    gl.enableVertexAttribArray(attributes[name]);
    gl.vertexAttribPointer(attributes[name],4,gl.FLOAT,false,stride,offset);
  }
  const seeds = new Float32Array(count*4);
  for (let i=0;i<seeds.length;i++) seeds[i]=Math.random();
  buffer(seeds);
  attribute('seed',16,0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE);
  const buffers = [buffer(createForm(0,count))];
  const pending = [];
  function bind(index, slot) {
    gl.bindBuffer(gl.ARRAY_BUFFER,buffers[index]);
    attribute('pos'+slot,32,0);
    attribute('dye'+slot,32,16);
  }

  return {
    async prepare(index) {
      if (buffers[index]) return;
      // Retain the GPU buffer only. Concurrent switches share the decode.
      pending[index] ??= (async () => {
        const assets = {};
        if (index===1) assets.map = await loadMap().catch(()=>null);
        if (index===3) assets.dog = await loadCorgi();
        buffers[index] = buffer(createForm(index,count,assets));
      })();
      return pending[index];
    },
    resize(rect, center, radius) {
      const density = Math.min(devicePixelRatio || 1,1.6,2100/rect.width);
      canvas.width = Math.round(rect.width*density);
      canvas.height = Math.round(rect.height*density);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(uniforms.screen,canvas.width,canvas.height);
      gl.uniform2f(uniforms.origin,center.x*density,canvas.height-center.y*density);
      targetScale = radius*density;
      gl.uniform1f(uniforms.scale,targetScale);
      gl.uniform1f(uniforms.exposure,Math.max(.13, Math.min(1, (targetScale/305)**1.85)) * (small ? 2.15 : 1.04));
    },
    paint({from,to,progress,time,scatter,force,aim,cursor}, dt = 0) {
      // All shapes use random samples, so drawing a prefix keeps the silhouette.
      // Enlarge the remaining points to preserve luminance on slower devices.
      slowFrames = dt > .065 ? slowFrames + 1 : 0;
      if (slowFrames === 6) {
        drawing = Math.max(15000, Math.floor(drawing / 2));
        slowFrames = 0;
      }
      gl.uniform1f(uniforms.pointScale,Math.max(1,targetScale/305)*Math.sqrt(count/drawing));
      gl.clear(gl.COLOR_BUFFER_BIT);
      bind(from,'A');
      bind(to,'B');
      gl.uniform2f(uniforms.forms,from,to);
      gl.uniform2f(uniforms.aim,aim.x,aim.y);
      gl.uniform2f(uniforms.cursor,cursor.x,cursor.y);
      gl.uniform1f(uniforms.time,time);
      gl.uniform1f(uniforms.transition,progress);
      gl.uniform1f(uniforms.scatter,scatter);
      gl.uniform1f(uniforms.force,force);
      gl.uniform1f(uniforms.field,1);
      gl.drawArrays(gl.POINTS,0,Math.round(drawing*.42));
      gl.uniform1f(uniforms.field,0);
      gl.drawArrays(gl.POINTS,0,drawing);
    },
  };
}
