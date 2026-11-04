/**
 * HeroShader — a hand-written WebGL1 fragment shader (no three.js).
 *
 * Domain-warped fbm noise renders a slow, liquid field that leans toward
 * the cursor. It can blend two palettes across a moving seam (used by the
 * Gateway's two "worlds") and "zoom" into itself for the fall-in dive.
 *
 * Rendered at reduced resolution (it's soft by nature) and paused whenever
 * it's off-screen or the tab is hidden, so it costs almost nothing on phones.
 */
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./smooth";

export type RGB = [number, number, number];
export interface Palette {
  bg: RGB;
  a: RGB; // main body colour
  b: RGB; // secondary wash
  c: RGB; // bright highlight
}

export interface ShaderControls {
  /** seam position 0–1 between palette 1 and palette 2 */
  split: number;
  /** 1 = seam is horizontal (top/bottom worlds), 0 = vertical */
  vertical: number;
  /** 0 = rest, 1 = fully "fallen in" */
  zoom: number;
}

const hex = (h: string): RGB => {
  const n = parseInt(h.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export const PALETTES = {
  dev: { bg: hex("#070709"), a: hex("#5433f2"), b: hex("#0d8c9e"), c: hex("#d4ff40") } as Palette,
  creative: { bg: hex("#0c0806"), a: hex("#e0561f"), b: hex("#8a2a3c"), c: hex("#ffc66b") } as Palette,
};

const VERT = `
attribute vec2 p;
void main(){ gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uSplit;
uniform float uVertical;
uniform float uZoom;
uniform vec3 uBg1, uA1, uB1, uC1;
uniform vec3 uBg2, uA2, uB2, uC2;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), u.x),
             mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++){ v += a * noise(p); p = r * p * 2.02; a *= 0.5; }
  return v;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes.xy;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes.xy) / uRes.y;

  // palette blend across the seam
  float s = mix(uv.x, 1.0 - uv.y, uVertical);
  float k = smoothstep(uSplit - 0.12, uSplit + 0.12, s);
  vec3 bg = mix(uBg1, uBg2, k);
  vec3 A = mix(uA1, uA2, k);
  vec3 B = mix(uB1, uB2, k);
  vec3 C = mix(uC1, uC2, k);

  // fall-in: spiral the field toward the centre & speed up time
  float z = uZoom * uZoom;
  float ang = z * 2.2;
  p = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p;
  p *= 1.0 / (1.0 + z * 5.0);
  float t = uTime * (0.045 + z * 0.9);

  vec2 m = (uMouse - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  p += m * 0.12 * (1.0 - uZoom);

  vec2 q = vec2(fbm(p * 1.4 + t), fbm(p * 1.4 - t + 3.1));
  vec2 r = vec2(fbm(p * 1.8 + 2.0 * q + vec2(1.7, 9.2) + t * 1.4),
                fbm(p * 1.8 + 2.0 * q + vec2(8.3, 2.8) - t));
  float f = fbm(p * 1.6 + 2.6 * r);

  vec3 col = bg;
  col = mix(col, A, smoothstep(0.35, 0.95, f) * 0.85);
  col = mix(col, B, smoothstep(0.55, 1.05, length(q)) * 0.4);
  col += C * pow(smoothstep(0.62, 1.0, f * r.x * 1.35), 3.0) * 0.55;

  float d = length(p - m * 0.9);
  col += A * 0.12 / (0.25 + d * d * 6.0);

  // dive: bright core blooms out from the centre
  float core = 1.0 - smoothstep(0.0, 0.9, length((uv - 0.5) * vec2(uRes.x / uRes.y, 1.0)));
  col += mix(A, C, 0.5) * core * z * 1.6;

  col = mix(bg, col, smoothstep(0.0, 0.55, uv.y) * (1.0 - uZoom) + uZoom);
  col *= 1.0 - 0.55 * (1.0 - uZoom) * pow(length(uv - vec2(0.5, 0.6)) * 1.15, 2.2);

  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.035;
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn(gl.getShaderInfoLog(s));
    return null;
  }
  return s;
}

interface Props {
  palette?: Palette;
  palette2?: Palette;
  controls?: React.MutableRefObject<ShaderControls>;
  className?: string;
}

export default function HeroShader({
  palette = PALETTES.dev,
  palette2,
  controls,
  className = "dv-shader",
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pal1 = useRef(palette);
  const pal2 = useRef(palette2 ?? palette);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
      preserveDrawingBuffer: false,
    });
    if (!gl || gl.isContextLost()) {
      canvas.classList.add("is-fallback");
      return;
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const U = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = U("uRes"), uTime = U("uTime"), uMouse = U("uMouse");
    const uSplit = U("uSplit"), uVertical = U("uVertical"), uZoom = U("uZoom");

    const setPal = (suffix: string, p: Palette) => {
      gl.uniform3fv(U(`uBg${suffix}`), p.bg);
      gl.uniform3fv(U(`uA${suffix}`), p.a);
      gl.uniform3fv(U(`uB${suffix}`), p.b);
      gl.uniform3fv(U(`uC${suffix}`), p.c);
    };
    setPal("1", pal1.current);
    setPal("2", pal2.current);

    const isSmall = window.innerWidth < 768;
    const scale = isSmall ? 0.35 : 0.5;

    const resize = () => {
      const w = Math.max(1, Math.floor(canvas.clientWidth * scale));
      const h = Math.max(1, Math.floor(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uRes, w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / window.innerWidth;
      mouse.ty = 1 - e.clientY / window.innerHeight;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const start = performance.now() - Math.random() * 20000;
    let raf = 0;
    let visible = true;

    const draw = (now: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      const c = controls?.current;
      gl.uniform1f(uSplit, c ? c.split : 0.5);
      gl.uniform1f(uVertical, c ? c.vertical : 0);
      gl.uniform1f(uZoom, c ? c.zoom : 0);
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const play = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const pause = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    // With reduced motion we still animate when a controller drives us
    // (the Gateway dive), otherwise draw a single still frame.
    if (prefersReducedMotion() && !controls) draw(performance.now());
    else play();

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && (!prefersReducedMotion() || controls)) play();
      else pause();
    });
    io.observe(canvas);

    const onVis = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", onVis);

    const onLost = (e: Event) => {
      e.preventDefault();
      pause();
      canvas.classList.add("is-fallback");
    };
    canvas.addEventListener("webglcontextlost", onLost);

    requestAnimationFrame(() => canvas.classList.add("is-on"));

    // Note: we intentionally don't force-lose the context on cleanup —
    // getContext() returns the same (dead) context if the effect re-runs.
    return () => {
      pause();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, [controls]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
