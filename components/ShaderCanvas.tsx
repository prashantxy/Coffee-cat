"use client";

import { useEffect, useRef } from "react";

type Variant = "latte" | "pour";

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uStir;
uniform float uVariant;

vec3 ESPRESSO = vec3(0.141, 0.086, 0.055);
vec3 COFFEE   = vec3(0.302, 0.180, 0.106);
vec3 CREMA    = vec3(0.620, 0.392, 0.220);
vec3 MILK     = vec3(0.961, 0.918, 0.851);

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = r * p * 2.02; a *= 0.5; }
  return v;
}
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

vec3 latte(vec2 p) {
  float r = length(p);
  // Stirring: inner liquid rotates faster than the rim, like a spoon swirl.
  float swirl = uTime * 0.18 + (0.55 - r) * (4.0 + uStir * 6.0);
  vec2 q = rot(swirl) * p;
  // The pointer drags the surface like a spoon tip.
  vec2 d = p - uMouse;
  q += d * 0.35 * exp(-dot(d, d) * 18.0) * (0.4 + uStir);

  float warp = fbm(q * 2.6 + uTime * 0.04);
  float n = fbm(q * 3.2 + warp * 1.6);

  // Milk pools toward the centre, crema rings the edge.
  float centre = 1.0 - smoothstep(0.0, 0.38, r);
  float milk = smoothstep(0.50, 0.56, n + centre * 0.32 - 0.06);
  float ribbons = smoothstep(0.02, 0.0, abs(n - 0.53)) * 0.35;

  vec3 col = mix(CREMA, COFFEE, smoothstep(0.08, 0.46, r));
  col = mix(col, ESPRESSO, smoothstep(0.40, 0.5, r) * 0.55);
  col = mix(col, MILK, clamp(milk * 0.92 + ribbons, 0.0, 1.0));

  // Glossy surface highlight
  float spec = exp(-dot(p - vec2(-0.16, 0.2), p - vec2(-0.16, 0.2)) * 22.0);
  col += spec * 0.22;
  // Inner shadow at the rim
  col *= 1.0 - smoothstep(0.38, 0.5, r) * 0.45;
  return col;
}

vec3 pour(vec2 p) {
  vec2 q = p * vec2(1.2, 2.0);
  q.x += uTime * 0.05;
  vec2 w = vec2(fbm(q + uTime * 0.03), fbm(q + 4.2 - uTime * 0.025));
  float n = fbm(q * 1.4 + w * 2.2 + (uMouse * 0.4));
  vec3 col = mix(ESPRESSO, COFFEE, smoothstep(0.25, 0.75, n));
  col = mix(col, CREMA, smoothstep(0.62, 0.8, n) * 0.6);
  col = mix(col, MILK, smoothstep(0.78, 0.86, n) * 0.35);
  // Vignette keeps text readable at the edges
  col *= 1.0 - smoothstep(0.4, 1.3, length(p)) * 0.6;
  return col;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  vec3 col = uVariant < 0.5 ? latte(p) : pour(p);
  // Film grain
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.035;
  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(s));
  }
  return s;
}

export default function ShaderCanvas({
  variant,
  className,
  label,
}: {
  variant: Variant;
  className?: string;
  label: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return;

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = {
      res: gl.getUniformLocation(prog, "uRes"),
      time: gl.getUniformLocation(prog, "uTime"),
      mouse: gl.getUniformLocation(prog, "uMouse"),
      stir: gl.getUniformLocation(prog, "uStir"),
      variant: gl.getUniformLocation(prog, "uVariant"),
    };
    gl.uniform1f(u.variant, variant === "latte" ? 0 : 1);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.res, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Pointer target + smoothed value: the swirl follows with momentum instead of snapping.
    const target = { x: 0, y: 0, stir: 0 };
    const cur = { x: 0, y: 0, stir: 0 };
    let lastMove = 0;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const m = Math.min(r.width, r.height);
      target.x = (e.clientX - r.left - r.width / 2) / m;
      target.y = -(e.clientY - r.top - r.height / 2) / m;
      target.stir = 1;
      lastMove = performance.now();
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !reduce) raf = requestAnimationFrame(frame);
    });
    io.observe(canvas);

    let raf = 0;
    const start = performance.now();
    function frame(now: number) {
      if (now - lastMove > 600) target.stir = 0;
      cur.x += (target.x - cur.x) * 0.06;
      cur.y += (target.y - cur.y) * 0.06;
      cur.stir += (target.stir - cur.stir) * 0.03;
      gl!.uniform1f(u.time, (now - start) / 1000);
      gl!.uniform2f(u.mouse, cur.x, cur.y);
      gl!.uniform1f(u.stir, cur.stir);
      gl!.drawArrays(gl!.TRIANGLES, 0, 6);
      if (visible && !reduce) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [variant]);

  return <canvas ref={ref} className={className} role="img" aria-label={label} />;
}
