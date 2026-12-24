import { studioLandscape } from "./studio";

// The same point samples as the home studio, viewed across the valley.
// Draw the utility corridor separately so it can fade into the distance.
type Point = [number, number, number];

function survey() {
  const { lines, dots, ground } = studioLandscape();
  const terrain = lines.length / 8;
  const wire = (a: Point, b: Point, alpha = 0.6) =>
    lines.push(...a, 0.84, 0.97, 1, alpha, 1, ...b, 0.84, 0.97, 1, alpha, 1);
  // Tapered four-sided lattice with crossed braces and hanging cables.
  let previous: Point[] = [];
  for (const [x, z, h] of [
    [-9.3, 1.2, 3.95],
    [-8, -2, 2.58],
    [-5.45, -5.1, 1.66],
    [-2.85, -8, 1],
  ]) {
    const [, base] = ground(x, z);
    const anchors: Point[] = [];
    const span = h * 0.16;
    const at = (a: number, b: number, d = 0): Point => [
      x + a * span,
      base + b * h,
      z + d * span,
    ];
    function leg(j: number, k: number) {
      const r = 0.19 + 0.56 * (1 - j / 9) ** 3;
      return at(
        (k % 4 < 2 ? -1 : 1) * r,
        j / 9,
        (k % 4 === 0 || k % 4 === 3 ? 1 : -1) * r,
      );
    }
    for (let i = 0; i < 9; i++)
      for (let k = 0; k < 4; k++) {
        const a = leg(i, k),
          b = leg(i + 1, k);
        wire(a, b, 0.85);
        wire(a, leg(i, k + 1), 0.51);
        wire(a, leg(i + 1, k + 1), 0.6);
        wire(b, leg(i, k + 1), 0.48);
      }
    for (const y of [0.62, 0.785, 0.95])
      for (const side of [-1, 1]) {
        const w = side * (1.27 - (y - 0.62) * 1.12);
        const hook = at(w, y - 0.049);
        wire(at(0, y + 0.05), at(w, y), 0.94);
        wire(at(0, y - 0.01), at(w, y), 0.84);
        wire(at(w, y), hook, 0.89);
        wire(at(0.18 * side, y + 0.047), at(w * 0.63, y - 0.004));
        anchors.push(hook);
      }
    previous.forEach((start, k) => {
      const end = anchors[k];
      let last = start;
      for (let j = 1; j <= 36; j++) {
        const t = j / 36;
        const next: Point = [
          start[0] + (end[0] - start[0]) * t,
          start[1] + (end[1] - start[1]) * t - 0.17 * h * Math.sin(t * Math.PI),
          start[2] + (end[2] - start[2]) * t,
        ];
        wire(last, next, 0.46);
        last = next;
      }
    });
    previous = anchors;
  }
  // A ribbed pipeline follows the right shoulder of the valley.
  function pipe(t: number, angle: number, scale = 1): Point {
    const r = (0.068 + t * 0.15) * scale;
    return [
      2 + 9.9 * t + Math.cos(angle) * r,
      -1.15 - 0.6 * t + Math.sin(angle) * r,
      -8 + 11.7 * t - Math.cos(angle) * r * 0.85,
    ];
  }
  const tau = 2 * Math.PI;
  for (let j = 0; j <= 84; j++) {
    const t = j / 84;
    if (j)
      for (let k = 0; k < 12; k++)
        wire(pipe((j - 1) / 84, (tau * k) / 12), pipe(t, (tau * k) / 12), 0.48);
    const joint = j % 12 === 0;
    if (j % 3 === 0)
      for (const d of joint ? [-0.004, 0, 0.004] : [0]) {
        for (let k = 0; k < 20; k++)
          wire(
            pipe(t + d, (tau * k) / 20, joint ? 1.28 : 1),
            pipe(t + d, (tau * (k + 1)) / 20, joint ? 1.28 : 1),
            joint ? 0.72 : 0.31,
          );
      }
    if (joint) {
      const [x, y, z] = pipe(t, 0);
      const foot = Math.min(y - 0.5, ground(x, z)[1]);
      for (const offset of [-0.42, 0.12]) {
        wire([x + offset, y - 0.18, z], [x + offset, foot, z]);
        wire([x + offset, y - 0.18, z], [x - 0.15, foot, z]);
      }
      wire([x - 0.48, y - 0.18, z], [x + 0.18, y - 0.18, z]);
    }
  }
  const data = new Float32Array(lines.length + dots.length);
  data.set(lines);
  data.set(dots, lines.length);
  return { data, terrain, edges: lines.length / 8, points: dots.length / 8 };
}

const vertex = `
 attribute vec3 position,color;
 attribute vec2 style;
 uniform float row,ratio,density;uniform mediump float layer;
 uniform vec2 eye,pointer;
 uniform vec3 accent;
 varying vec4 tint;
 void main(){
   float z=(position.z+9.)/13.5;
   float side=row==1.?-1.:1.;
   float yaw=eye.x*.095+(row-1.)*.116;
   float x=side*(position.x*cos(yaw)-(position.z+2.)*sin(yaw));
   float depth=z+side*position.x*sin(yaw)*.058;
   float y=.235-depth*1.18+(position.y+2.6)*.19+eye.y*(depth-.44)*.12;
   float u=x/(14.5-4.25*depth);
   y+=(row-1.)*.09*sin(position.x*.54);
   vec2 point=vec2(u,(2.-row*2.+y)/3.);
   gl_Position=vec4(point,0.,1.);
   vec2 delta=(point-pointer)*vec2(ratio,1.);
   float spot=exp(-dot(delta,delta)*51.);
   float edge=smoothstep(.14,.69,abs(u));
   float fade=1.-smoothstep(.72,1.03,abs(y));
   float a=style.x*fade*(.24+.76*edge);
   if(layer==1.) a*=.85;
   if(layer==2.) a*=1.24;
   tint=vec4(mix(color,accent,.48*spot),a*(1.+spot*1.2));
   gl_PointSize=clamp(style.y*density*(1.06+.32*depth+.55*spot),1.,4.);
 }`;
const fragment = `
 precision mediump float;
 varying vec4 tint;
 uniform mediump float layer;
 void main(){
   float a=tint.a;
   if(layer==2.)a*=1.-smoothstep(.18,.5,length(gl_PointCoord-.5));
   gl_FragColor=vec4(tint.rgb,a);
 }`;

export function startCourseScan(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return;
    }
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const { data, terrain, edges, points } = survey();
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  for (const [name, size, offset] of [
    ["position", 3, 0],
    ["color", 3, 12],
    ["style", 2, 24],
  ] as const) {
    const a = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, size, gl.FLOAT, false, 32, offset);
  }
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const eye = uniform("eye"),
    pointer = uniform("pointer"),
    accent = uniform("accent"),
    row = uniform("row"),
    layer = uniform("layer");
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const resize = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const d = Math.min(
      devicePixelRatio,
      2,
      3600 / Math.max(h, 1),
      Math.sqrt(3500000 / Math.max(w * h, 1)),
    );
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(uniform("ratio"), w / Math.max(h, 1));
    gl.uniform1f(uniform("density"), d * Math.min(1, 0.51 + w / 1500));
  };
  const lost = () => delete canvas.dataset.ready;
  canvas.addEventListener("webglcontextlost", lost);
  return {
    resize,
    draw(x: number, y: number, scroll: number, tone: string) {
      if (gl.isContextLost()) return;
      gl.uniform2f(eye, x * 0.7 + scroll * 0.4, scroll - y * 0.24);
      gl.uniform2f(pointer, x, y);
      gl.uniform3fv(
        accent,
        [1, 3, 5].map((k) => parseInt(tone.slice(k, k + 2), 16) / 255),
      );
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (let i = 0; i < 3; i++) {
        gl.uniform1f(row, i);
        gl.uniform1f(layer, 0);
        gl.drawArrays(gl.LINES, 0, terrain);
        gl.uniform1f(layer, 2);
        gl.drawArrays(gl.POINTS, edges, points);
        if (i === 1) continue;
        gl.uniform1f(layer, 1);
        gl.drawArrays(gl.LINES, terrain, edges - terrain);
      }
      if (!canvas.dataset.ready) canvas.dataset.ready = "true";
    },
    destroy() {
      canvas.removeEventListener("webglcontextlost", lost);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
