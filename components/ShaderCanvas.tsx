"use client";

import { useEffect, useRef } from "react";
import { LITE } from "@/lib/gsap";

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;

vec3 PINE     = vec3(0.043, 0.165, 0.171);
vec3 TEAL     = vec3(0.106, 0.341, 0.349);
vec3 LAGOON   = vec3(0.165, 0.540, 0.560);
vec3 TURMERIC = vec3(0.957, 0.788, 0.235);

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
// Fine powder drifting through the air, with a few bright specks.
vec3 powder(vec2 p) {
  vec2 q = p * vec2(1.2, 2.0);
  q.x += uTime * 0.05;
  vec2 w = vec2(fbm(q + uTime * 0.03), fbm(q + 4.2 - uTime * 0.025));
  float n = fbm(q * 1.4 + w * 2.2 + (uMouse * 0.4));
  vec3 col = mix(PINE, TEAL, smoothstep(0.25, 0.75, n));
  col = mix(col, LAGOON, smoothstep(0.62, 0.85, n) * 0.4);
  col = mix(col, TURMERIC, smoothstep(0.74, 0.9, n) * 0.4);
  vec2 grid = (p + vec2(uTime * 0.02, -uTime * 0.03)) * 60.0;
  float speck = smoothstep(0.22, 0.0, length(fract(grid) - 0.5));
  col += TURMERIC * step(0.985, hash(floor(grid))) * speck * n;
  // Vignette keeps text readable at the edges
  col *= 1.0 - smoothstep(0.4, 1.3, length(p)) * 0.5;
  return col;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  vec3 col = powder(p);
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
  className,
  label,
}: {
  className?: string;
  label: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia(LITE).matches) return; // The gradient behind the canvas stays.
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
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The powder is soft, so a lower resolution looks the same and costs far less on a phone.
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const dpr = touch ? 0.75 : Math.min(window.devicePixelRatio || 1, 1.25);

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

    // Pointer target + smoothed value: the powder follows with momentum instead of snapping.
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const m = Math.min(r.width, r.height);
      target.x = (e.clientX - r.left - r.width / 2) / m;
      target.y = -(e.clientY - r.top - r.height / 2) / m;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf); // Never run two loops at once.
      visible = entry.isIntersecting;
      if (visible && !reduce) raf = requestAnimationFrame(frame);
    });
    io.observe(canvas);

    const start = performance.now();
    function frame(now: number) {
      cur.x += (target.x - cur.x) * 0.06;
      cur.y += (target.y - cur.y) * 0.06;
      gl!.uniform1f(u.time, (now - start) / 1000);
      gl!.uniform2f(u.mouse, cur.x, cur.y);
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
  }, []);

  return <canvas ref={ref} className={className} role="img" aria-label={label} />;
}
