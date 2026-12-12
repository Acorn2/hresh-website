// Orthographic projection. The HTML pin and the sampled map share the same camera.
const radius = 0.4425;
const radians = Math.PI / 180;
// Tongliao city coordinates from the UNGEGN gazetteer.
const pinLongitude = 122.27 * radians;
const pinLatitude = 43.62 * radians;

const vertex = `
attribute vec2 point;
varying vec2 screen;
void main() {
  screen = point;
  gl_Position = vec4(point, 0.0, 1.0);
}`;
const fragment = `
precision mediump float;
varying vec2 screen;
uniform sampler2D surface;
uniform vec2 camera;
const float PI = 3.14159265;
const float TAU = 6.28318530;
float gridLine(float x) {
  float distance = abs(fract(x + .5) - .5);
  return 1. - smoothstep(.008, .036, distance);
}
void main() {
  vec2 pos = screen / ${(2 * radius).toFixed(3)};
  float rr = dot(pos,pos);
  float edge = sqrt(rr);
  if (rr >= 1.) {
    float halo = exp(-(edge - 1.) * 41.);
    gl_FragColor = vec4(.16,.85,.86,halo * .43);
    return;
  }
  float depth = sqrt(1.-rr);
  vec3 n = vec3(pos,depth);
  float cy = cos(camera.y), sy = sin(camera.y);
  float lat = asin(clamp(pos.y*cy + depth*sy,-1.,1.));
  float lon = camera.x + atan(pos.x,depth*cy-pos.y*sy);
  vec2 uv = vec2(fract(lon/TAU+.5), .5-lat/PI);
  float map = texture2D(surface,uv).r;
  float light = max(0.,dot(n, normalize(vec3(-.58,.64,.8))));
  float rim = pow(1.-depth, 2.5);
  vec3 ocean = mix(vec3(.015,.052,.13),vec3(.035,.22,.25),light);
  vec3 land = mix(vec3(.07,.21,.37),vec3(.12,.52,.48),light);
  vec3 color = mix(ocean,land,smoothstep(.07,.51,map));
  vec2 cell = fract(uv * vec2(216.,108.)) - .5;
  float dots = (1.-smoothstep(.11,.34,length(cell))) * smoothstep(.13,.55,map);
  color += dots * (.42+.58*light) * vec3(.42,.82,.75);
  color += smoothstep(.64,1.,map)*vec3(.19,.40,.39);
  float grid = max(gridLine(lon/(PI/12.)),gridLine(lat/(PI/12.)));
  color += grid*vec3(.055,.16,.19)*(.3+.7*depth);
  color += rim * mix(vec3(.08,.32,.68),vec3(.28,.94,.89),light);
  gl_FragColor = vec4(color,1.);
}`;

export async function createGlobe(canvas) {
  const gl = canvas.getContext('webgl', { alpha:true, antialias:false, depth:false, premultipliedAlpha:false, powerPreference:'low-power' });
  if (!gl) return null;
  const image = new Image();
  image.src = '/works/showcase/atlas-surface.png';
  await image.decode();
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const point = gl.getAttribLocation(program,'point');
  gl.enableVertexAttribArray(point);
  gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  const camera = gl.getUniformLocation(program,'camera');
  const pin = canvas.parentElement.querySelector('.place-pin');

  return (time, pointerX, pointerY, displaySize) => {
    const longitude = pinLongitude + (14 * Math.sin(time * .32) + 6 * pointerX) * radians;
    const latitude = pinLatitude + (5 * Math.sin(time * .24) - 3 * pointerY) * radians;
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(camera,longitude,latitude);
    gl.drawArrays(gl.TRIANGLES,0,3);
    const delta = pinLongitude - longitude;
    const east = Math.cos(pinLatitude)*Math.sin(delta);
    const north = Math.cos(latitude)*Math.sin(pinLatitude) - Math.sin(latitude)*Math.cos(pinLatitude)*Math.cos(delta);
    if (pin) {
      const x = (.5 + radius * east) * displaySize;
      const y = (.5 - radius * north) * displaySize;
      pin.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }
  };
}
