// Each form supplies the same number of points. A particle keeps its identity
// as the vertex shader interpolates between two buffers.
const { sin, cos, abs, sqrt, PI } = Math;
const tau = 2 * PI;

function sequence(seed) {
  return () => {
    seed = Math.imul(seed, 1664525) + 1013904223;
    return (seed >>> 0) / 4294967296;
  };
}

function cubic(a, b, c, d, t) {
  const s = 1 - t;
  return a * s ** 3 + 3 * b * s * s * t + 3 * c * s * t * t + d * t ** 3;
}

// A swallowtail has two independently curved lobes on either side. Each row
// follows the perimeter from the leading edge to the base of the wing.
const fore = [
  [.054,.10], [.24,.43,.86,.91,1.016,.818],
  [1.09,.77,1.015,.56,.959,.40],
  [.91,.23,.77,.02,.626,-.057],
  [.46,-.146,.18,-.08,.037,.005],
];
const hind = [
  [.048,.01], [.32,.11,.675,.065,.745,-.024],
  [.81,-.124,.72,-.35,.635,-.44],
  [.59,-.5,.58,-.68,.523,-.777],
  [.494,-.828,.503,-.604,.458,-.531],
  [.288,-.64,.091,-.445,.055,-.089],
];

function perimeter(path, t) {
  const section = t * (path.length - 1);
  const i = Math.min(Math.floor(section), path.length - 2);
  const [x, y, u, v, a, b] = path[i+1];
  return [cubic(path[i].at(-2), x, u, a, section - i), cubic(path[i].at(-1), y, v, b, section - i)];
}

function wing(upper, side, t, r) {
  const [ex, ey] = perimeter(upper ? fore : hind, t);
  const scallops = upper ? 12 : 15;
  const edge = 1 - (t > .25 && t < .95 ? .026 * sin(PI * t * scallops) ** 2 : 0);
  const x = .035 + r * (ex * edge - .035);
  const y = ey * edge * r + (upper ? .085 : -.035) * (1 - r) + (upper ? .04 : -.043) * sin(PI * r);
  const z = (upper ? .065 : -.053) * sin(PI*r) + .012 * cos(t * tau * scallops) * r + .075 * y * x;
  return [side * x, y, z];
}

function butterfly(rand, put) {
  const side = rand() < .5 ? 1 : -1;
  const part = rand();
  if (part < .062) {
    const t = rand();
    if (part < .018) {
      const x = cubic(.018,.012,.225,.188,t);
      const y = cubic(.171,.33,.444,.493,t);
      put(side*x, y, .054 + .071*t, .8, [.37,.8,1], t > .95 ? 1.7 : .92);
    } else {
      const a = tau*rand(), y = -.36 + .57*t;
      const w = (.019 + .031 * Math.exp(-((t-.73)**2)/.016)) * sin(t*PI)**.45;
      const band = .35 + .75 * cos(48*t)**4;
      put(cos(a)*w,y,.04+sin(a)*w,band,[.46,.84,1],1.55);
    }
    return;
  }
  const upper = rand() < .62;
  const veins = upper ? 12 : 15;
  const kind = rand();
  let t = rand(), r = sqrt(rand()), size = .88 + rand()**2 * 1.47;
  let light = .15 + .62 * rand(), haze = .004;
  if (kind < .18) {
    // Iridescent double edge and broken line just inside it.
    r = rand() < .67 ? 1 : .945;
    light = r === 1 ? .77 : .38;
    haze = rand() < .7 ? .002 : .016;
  } else if (kind < .38) {
    const rib = Math.floor(t * veins);
    t = (rib + .14 * sin(r * PI)) / veins;
    r = .08 + .89*rand();
    light = .81;
    haze = .0024;
    if (rand() < .35) t += .46 * Math.max(0, r-.53) / veins;
  } else if (kind < .48) {
    const a = rand()*tau;
    const i = Math.floor(t * veins);
    t = (i+.5+.29*cos(a)*sqrt(rand()))/veins;
    r = .83 + .053*sin(a)*sqrt(rand()) + .026*sin(i*4);
    light = .78;
    size *= 1.1;
  } else if (kind < .59) {
    // Fine streams of scales shed from the outer contour.
    r = .6 + .4 * rand();
    haze = .024 + rand()**3 * .18;
    light = .21 + .4*rand();
    size *= 1.18;
  } else {
    const cell = (t * veins) % 1;
    const bar = sin(cell * PI);
    light *= (.39 + 1.3*bar) * (.27 + .92 * sin(PI*r)**.75);
    if (r > .73) light *= .3;
    if (r > .53 && r < .66 + .054*bar) light *= 2.1;
    if (r < .26) light *= .35;
    haze = .009;
  }
  const [x,y,z] = wing(upper,side,t,r);
  const blue = .5 + .5 * sin(7*r - 3*t + (upper ? .44 : 2.6));
  let rgb = [.055 + .085*blue, .18 + .64*blue, 1];
  if (kind < .18) rgb = [.28,.71,1];
  if (kind >= .38 && kind < .48) rgb = upper ? [.41,.9,1] : [.7,.75,1];
  if (!upper && kind >= .38 && kind < .48 && t > .35 && t < .86) rgb = [1,.48,.17];
  if (rand() < .045) {
    light *= 2.4;
    size *= 1.7;
    rgb = [.6,.88,1];
  }
  put(x+(rand()-.5)*haze*2, y+(rand()-.5)*haze*2, z+(rand()-.5)*haze*2, light, rgb, size);
}

function planet(rand, put, { map }) {
  const u = rand(), a = tau*rand();
  if (u < .14) {
    const angle = rand() < .6 ? -.32 : .51;
    const r = .97 + .08 * rand() + .14*sin(3*angle);
    const x = r*cos(a), y = -r*.22*sin(a);
    put(x*cos(angle)-y*sin(angle), y*cos(angle)+x*sin(angle), r*.89*sin(a),
      .17 + .8*rand()**6, [.34,.92,1], .85 + rand());
    return;
  }
  let lon,lat,land;
  for (let attempt = 0; attempt < 9; attempt++) {
    lon = rand();
    lat = Math.acos(rand()*2-1) / PI;
    land = map && map.data[4*(Math.floor(lat*map.height)*map.width + Math.floor(lon*map.width))] > 70;
    if (land || u < .36 || !map) break;
  }
  if (u < .29) {
    if (rand() < .5) lon = Math.round(lon*24)/24;
    else lat = Math.round(lat*12)/12;
  }
  const phi = (lon-.5)*tau - 1.73, theta = PI*lat;
  const r = .794 + (land ? .01 + rand()*.013 : 0);
  const light = u < .29 ? .46 : land ? .29 + rand()*.6 : .15;
  put(r*sin(phi)*sin(theta),r*cos(theta),r*cos(phi)*sin(theta),light,
    land ? [.16,.88,.88] : [.08,.48,1],1.05+rand()**2*1.7);
}

function chain(rand, put) {
  // Two interlocked rounded links with perpendicular cross sections.
  const link = rand() < .5 ? 1 : -1;
  const a = rand()*tau, b = rand()*tau;
  const wire = .112 * (.87+.13*rand());
  const r = .249 + wire*cos(b);
  const straight = .174;
  const arc = rand() < .68;
  const x = link*.298 + (arc ? cos(a)*r + Math.sign(cos(a))*straight : (rand()*2-1)*straight);
  const y = arc ? sin(a)*r : Math.sign(sin(a))*r;
  const z = wire*sin(b);
  const tilt = link*PI*.25;
  const highlight = .21 + abs(sin(b+tilt))**12 + .4*abs(cos(b*8))**13;
  put(x*1.18,(y*cos(tilt)-z*sin(tilt))*1.18,(y*sin(tilt)+z*cos(tilt))*1.18,
    highlight,link>0 ? [1,.48,.13] : [.24,.64,1],1.25+rand()**2*1.3);
}

const gold = [1, .53, .15];
const moon = [1, .97, .91];
const darkFur = [.085, .105, .16];
const rim = [.44, .59, .82];

export async function loadCorgi() {
  const { data, width, height } = await pixels('/optimized/hresh-corgi-sit.png');
  const body = [], edges = [];
  // Compare alpha as well as luminance so dark fur still has a sharp outer rim.
  for (let y = 1; y < height-1; y++) {
    for (let x = 1; x < width-1; x++) {
      const i = (y*width+x)*4;
      if (data[i+3] <= 45) continue;
      let gradient = 0;
      for (const j of [i-4,i+4,i-width*4,i+width*4]) {
        gradient = Math.max(gradient, abs(data[i+3]-data[j+3]),
          abs(data[i+1]-data[j+1]), abs(data[i+2]-data[j+2]));
      }
      // Discard the translucent sticker trim, keeping the ink immediately inside.
      if (data[i+3] < 250) continue;
      if (data[i+2] > 180 && (
        (data[i-12+3] < 200 && data[i+12+3] < 200) ||
        (data[i-width*12+3] < 200 && data[i+width*12+3] < 200)
      )) continue;
      if (gradient > 68) edges.push(i);
      else body.push(i);
    }
  }
  if (!edges.length || !body.length) throw Error('Empty corgi silhouette');
  return { data, width, height, body, edges };
}

function corgi(rand, put, { dog }) {
  const { data, width, height, edges, body } = dog;
  const part = rand();
  if (part < .018) {
    const a = rand()*tau, r = .85+.46*rand();
    put(r*cos(a), r*sin(a), rand()-.5, .24+rand()*.65, rand()<.45 ? gold : moon, .8+rand()*1.75);
    return;
  }
  const edge = part < .288;
  const pool = edge ? edges : body;
  const i = pool[Math.floor(rand()*pool.length)];
  const u = (i/4 % width + rand())/width;
  const v = (Math.floor(i/4 / width) + rand())/height;
  const x = (u-.533)*2, y = (.51-v)*2;
  // Continuous relief: chest, cheek and projecting muzzle. Keep the pen lines
  // on the same surface as the fur, including when the head tilts.
  const dome = (cx,cy,w,h) => Math.exp(-(((x-cx)/w)**2 + ((y-cy)/h)**2));
  const z = .29*dome(.12,-.31,.57,.4) + .34*dome(-.32,.29,.32,.31)
    + .21*dome(-.61,.23,.18,.14) - .1 + .024*(rand()-.5);
  const ink = data[i] < 125;
  const face = u < .39 && v > .28 && v < .47;
  const glint = face && data[i+2] > 185 && abs(u-.35)<.006 && abs(v-.335)<.006;
  // Only the outer silhouette catches blue light. Keep the saddle dark.
  const alpha = i + 3;
  const outline = ink && edge && (data[alpha-4] < 180 || data[alpha+4] < 180 ||
    data[alpha-width*4] < 180 || data[alpha+width*4] < 180);
  let rgb = ink ? (outline ? rim : darkFur) : data[i]-data[i+2] > 78 ? gold : moon;
  let size = 1.09 + 1.34*rand()**2;
  let light = (edge ? .64 : .34) + .47*rand();
  // Keep a clean shadow line on the muzzle. Light the adjacent cream fur
  // instead of filling the nose, smile and pupils with bright points.
  if (face && !ink) {
    light *= 1.18;
    size *= 1.08;
    if (edge) rgb = gold;
  }
  if (rgb === gold) {
    size *= 1.13;
    light *= 1.25;
  }
  if (ink && face) {
    light = .055;
    size = .72;
  } else if (glint) {
    light = 2;
    size = 2;
  } else if (rand() < .045) {
    rgb = [1,.75,.35];
    size *= 1.28;
    light *= 1.65;
  }
  put(x,y,z,light,rgb,size);
}

export function createForm(index, count, assets = {}) {
  const rand = sequence(97+index*1701);
  const data = new Float32Array(count*8);
  let offset = 0;
  const put = (x,y,z,brightness,color,size) => {
    data[offset++] = x;
    data[offset++] = y;
    data[offset++] = z;
    data[offset++] = brightness;
    data[offset++] = color[0];
    data[offset++] = color[1];
    data[offset++] = color[2];
    data[offset++] = size;
  };
  const sample = [butterfly, planet, chain, corgi][index];
  for (let i = 0; i < count; i++) sample(rand,put,assets);
  return data;
}

export function loadMap() {
  return pixels('/works/showcase/atlas-surface.png');
}

async function pixels(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const surface = document.createElement('canvas');
  surface.width = image.naturalWidth;
  surface.height = image.naturalHeight;
  const ctx = surface.getContext('2d');
  ctx.drawImage(image,0,0);
  return ctx.getImageData(0,0,surface.width,surface.height);
}
