import React, { useEffect, useRef } from 'react';
import { Award, GraduationCap, Users } from 'lucide-react';
import { MEDIA_ASSETS } from '../data/assets';
import { parseMp4Index } from '../lib/mp4Index';
import { EmbossFilterSvg, FourPointStar, TennisBallEmblem } from './Icons';

export interface StageScrollState {
  reveal: number;
  exitProgress: number;
  isOpen: boolean;
  ending: number;
}

interface FilmStageProps {
  onStateChange: (state: StageScrollState) => void;
}

const LAST_BASE_FRAME = 120;
const BASE_FPS = 24;

// Piecewise linear upright framing (frame -> horizontal focal point 0..1)
const UPRIGHT_TRACK: Array<[number, number]> = [
  [46, 0.5],
  [46.5, 0.53],
  [47, 0.6],
  [47.5, 0.68],
  [48, 0.76],
  [49, 0.79],
  [50, 0.77],
  [52, 0.73],
  [54, 0.69],
  [58, 0.62],
  [62, 0.59],
  [66, 0.55],
  [75, 0.52],
  [87, 0.53],
  [92, 0.55],
  [97, 0.56],
];

function sampleUprightFocus(frame: number): number {
  if (frame <= UPRIGHT_TRACK[0][0]) return UPRIGHT_TRACK[0][1];
  const last = UPRIGHT_TRACK[UPRIGHT_TRACK.length - 1];
  if (frame >= last[0]) return last[1];
  for (let i = 0; i < UPRIGHT_TRACK.length - 1; i++) {
    const [f0, x0] = UPRIGHT_TRACK[i];
    const [f1, x1] = UPRIGHT_TRACK[i + 1];
    if (frame >= f0 && frame <= f1) {
      const t = (frame - f0) / (f1 - f0);
      return x0 + (x1 - x0) * t;
    }
  }
  return 0.5;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

const VERTEX_SHADER = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uEarlier;
uniform sampler2D uLater;
uniform sampler2D uMotion;
uniform float uTile;
uniform float uT;
uniform float uHasAtlas;
out vec4 fragColor;

vec2 readFlow(vec2 uv) {
  float col = mod(uTile, 10.0);
  float row = floor(uTile / 10.0);
  vec2 atlasSize = vec2(1920.0, 1296.0);
  vec2 tileSize = vec2(192.0, 108.0);
  vec2 clamped = clamp(uv * tileSize, vec2(0.5), tileSize - 0.5) / atlasSize;
  vec2 origin = vec2(col, row) * tileSize / atlasSize;
  vec2 rg = texture(uMotion, origin + clamped).rg;
  vec2 val = (rg * 255.0 - 128.0) / 10.0;
  vec2 signedSq = val * abs(val);
  return signedSq / vec2(960.0, 540.0);
}

void main() {
  if (uT <= 0.001 || uHasAtlas < 0.5) {
    fragColor = uT >= 0.5 ? texture(uLater, vUv) : texture(uEarlier, vUv);
    return;
  }
  vec2 flowMid = readFlow(vUv);
  vec2 flow = readFlow(vUv + (0.5 - uT) * flowMid);
  vec2 uv0 = clamp(vUv - uT * flow, 0.0, 1.0);
  vec2 uv1 = clamp(vUv + (1.0 - uT) * flow, 0.0, 1.0);
  float s = smoothstep(0.0, 1.0, uT);
  fragColor = mix(texture(uEarlier, uv0), texture(uLater, uv1), s);
}`;

const LEFT_FINALE_LINES = [
  { text: 'البادل هو التنس', indent: 0 },
  { text: 'في أبهى صوره الاجتماعية:', indent: 0 },
  { text: 'أربعة لاعبين،', indent: 1 },
  { text: 'ملعبٌ أكثر قرباً،', indent: 1 },
  { text: 'وجدرانٌ زجاجية تُبقي', indent: 1 },
  { text: 'الكرة في اللعب دائماً.', indent: 1 },
  { text: 'معظم الوافدين يبدأون', indent: 2 },
  { text: 'التبادل خلال الساعة', indent: 2 },
  { text: 'الأولى.', indent: 2 },
];

const RIGHT_FINALE_LINES = [
  { text: 'تعال لمباراةٍ وابقَ', indent: 0, netGap: false },
  { text: 'لأمسيةٍ كاملة على الشرفة.', indent: 0, netGap: false },
  { text: 'أحضر شريكك في اللعب', indent: 0, netGap: false },
  { text: 'أو نختار لك رفيقاً،', indent: 1, netGap: true },
  { text: 'ولا تنسَ وقتاً للقهوة', indent: 1, netGap: false },
  { text: 'بجانب الشبكة.', indent: 1, netGap: false },
];

// Build architectural geometry SVG paths once
const GEOMETRY_VERTICALS = [-2600, -1560, -520, 520, 1560, 2600];
const GEOMETRY_BOWL_CENTERS = [-2080, -1040, 0, 1040, 2080];

export const FilmStage: React.FC<FilmStageProps> = ({ onStateChange }) => {
  const mainRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLDivElement | null>(null);
  const apertureRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const sealRef = useRef<HTMLImageElement | null>(null);
  const embossLeftRef = useRef<HTMLDivElement | null>(null);
  const embossRightRef = useRef<HTMLDivElement | null>(null);
  const noteRef = useRef<HTMLDivElement | null>(null);
  const geometryRef = useRef<SVGSVGElement | null>(null);
  const cornerFlowerWrapRef = useRef<HTMLDivElement | null>(null);
  const sideFlowerWrapRef = useRef<HTMLDivElement | null>(null);
  const heroCopyRef = useRef<HTMLDivElement | null>(null);
  const goldRingRef = useRef<HTMLDivElement | null>(null);
  const goldRibbonsRef = useRef<SVGSVGElement | null>(null);
  const finaleRef = useRef<HTMLElement | null>(null);
  const finaleTitleRef = useRef<HTMLHeadingElement | null>(null);
  const finaleScriptPathRef = useRef<SVGPathElement | null>(null);
  const finaleScriptTextRef = useRef<HTMLDivElement | null>(null);
  const finalePatchRef = useRef<HTMLImageElement | null>(null);
  const finaleStarRef = useRef<SVGSVGElement | null>(null);
  const finaleHaloRef = useRef<SVGSVGElement | null>(null);
  const railRuleLRef = useRef<HTMLDivElement | null>(null);
  const railRuleRRef = useRef<HTMLDivElement | null>(null);
  const railItemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const copyLineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const wordmarkPathRef = useRef<SVGPathElement | null>(null);
  const wordmarkTextRef = useRef<HTMLDivElement | null>(null);

  const onStateChangeRef = useRef(onStateChange);
  onStateChangeRef.current = onStateChange;

  useEffect(() => {
    const mainEl = mainRef.current;
    const stageEl = stageRef.current;
    const measureEl = measureRef.current;
    const apertureEl = apertureRef.current;
    const videoEl = videoRef.current;
    const canvasEl = canvasRef.current;
    if (!mainEl || !stageEl || !measureEl || !apertureEl || !videoEl || !canvasEl) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;

    let rafId = 0;
    let disposed = false;

    // Metrics
    let H = window.innerHeight;
    let W = window.innerWidth;
    let seen = measureEl.getBoundingClientRect().height || H;
    let outroPx = H * 1.2;
    let exitPx = H * 1.3;
    let L = Math.max(2400, Math.min(4200, H * 3.4));
    let framesPerPx = LAST_BASE_FRAME / L;
    let introFrames = H * framesPerPx;
    let outroFrames = outroPx * framesPerPx;
    let exitFrames = exitPx * framesPerPx;

    const updateMetrics = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      seen = measureEl.getBoundingClientRect().height || H;
      outroPx = H * 1.2;
      exitPx = H * 1.3;
      L = Math.max(2400, Math.min(4200, H * 3.4));
      mainEl.style.height = `${2 * H + L + outroPx + exitPx}px`;
      framesPerPx = LAST_BASE_FRAME / L;
      introFrames = H * framesPerPx;
      outroFrames = outroPx * framesPerPx;
      exitFrames = exitPx * framesPerPx;
    };
    updateMetrics();

    // Scroll playhead state
    let targetPos = (window.scrollY - H) * framesPerPx;
    let pos = targetPos;
    let vel = 0;
    let lastTime = performance.now();
    let lastEmittedToneKey = '';

    // Strike flight animation state (triggered when exitProgress > 0.66)
    let strikeActive = false;
    let strikeStart = 0;
    let strikeDir: 1 | -1 = 1;
    let flight = 0;

    // Pointer parallax
    let ptrTargetX = 0;
    let ptrTargetY = 0;
    let ptrX = 0;
    let ptrY = 0;

    // Decoder / Renderer state
    let useWebCodecs = false;
    let videoReady = false;
    let lastVideoFrame = -1;
    let gl: WebGL2RenderingContext | null = null;
    let glProgram: WebGLProgram | null = null;
    let texSlots: [WebGLTexture | null, WebGLTexture | null] = [null, null];
    let texAtlas: WebGLTexture | null = null;
    let atlasLoaded = false;
    let uniformTile: WebGLUniformLocation | null = null;
    let uniformT: WebGLUniformLocation | null = null;
    let uniformHasAtlas: WebGLUniformLocation | null = null;
    let uploadedSlots: [number, number] = [-1, -1];
    const frameCache = new Map<number, VideoFrame>();
    let totalSamples = 0;

    const closeAllFrames = () => {
      frameCache.forEach((f) => {
        try {
          f.close();
        } catch {
          // ignore
        }
      });
      frameCache.clear();
    };

    const drawFramePairToGl = (sampleIdx: number, frac: number) => {
      if (!gl || !glProgram || !texSlots[0] || !texSlots[1]) return false;
      const clamped0 = Math.max(0, Math.min(totalSamples - 1, sampleIdx));
      const clamped1 = Math.max(0, Math.min(totalSamples - 1, sampleIdx + 1));
      const f0 = frameCache.get(clamped0);
      const f1 = frameCache.get(clamped1) || f0;
      if (!f0) return false;

      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);

      const slot0 = clamped0 % 2;
      if (uploadedSlots[slot0] !== clamped0) {
        gl.activeTexture(slot0 === 0 ? gl.TEXTURE0 : gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, texSlots[slot0]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f0);
        uploadedSlots[slot0] = clamped0;
      }

      if (f1 && clamped1 !== clamped0) {
        const slot1 = clamped1 % 2;
        if (uploadedSlots[slot1] !== clamped1) {
          gl.activeTexture(slot1 === 0 ? gl.TEXTURE0 : gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, texSlots[slot1]);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f1);
          uploadedSlots[slot1] = clamped1;
        }
      }

      const t = atlasLoaded ? frac : frac >= 0.5 ? 1 : 0;
      const baseTile = Math.min(119, Math.max(0, Math.floor((clamped0 / Math.max(1, totalSamples - 1)) * 120)));

      gl.uniform1f(uniformTile, baseTile);
      gl.uniform1f(uniformT, slot0 === 0 ? t : 1 - t);
      gl.uniform1f(uniformHasAtlas, atlasLoaded ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    };

    const initWebGl = (): boolean => {
      try {
        const context = canvasEl.getContext('webgl2', {
          alpha: false,
          depth: false,
          antialias: false,
          powerPreference: 'high-performance',
        });
        if (!context) return false;

        const dbg = context.getExtension('WEBGL_debug_renderer_info');
        if (dbg) {
          const rendererName = String(context.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
          if (/swiftshader|llvmpipe|software|warp/i.test(rendererName)) return false;
        }

        const vs = context.createShader(context.VERTEX_SHADER);
        const fs = context.createShader(context.FRAGMENT_SHADER);
        if (!vs || !fs) return false;
        context.shaderSource(vs, VERTEX_SHADER);
        context.compileShader(vs);
        context.shaderSource(fs, FRAGMENT_SHADER);
        context.compileShader(fs);
        if (!context.getShaderParameter(vs, context.COMPILE_STATUS) || !context.getShaderParameter(fs, context.COMPILE_STATUS)) {
          return false;
        }

        const prog = context.createProgram();
        if (!prog) return false;
        context.attachShader(prog, vs);
        context.attachShader(prog, fs);
        context.linkProgram(prog);
        if (!context.getProgramParameter(prog, context.LINK_STATUS)) return false;
        context.useProgram(prog);

        const makeTex = () => {
          const tex = context.createTexture();
          context.bindTexture(context.TEXTURE_2D, tex);
          context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MIN_FILTER, context.LINEAR);
          context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MAG_FILTER, context.LINEAR);
          context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_S, context.CLAMP_TO_EDGE);
          context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_T, context.CLAMP_TO_EDGE);
          return tex;
        };

        const t0 = makeTex();
        const t1 = makeTex();
        const tAtlas = makeTex();

        context.uniform1i(context.getUniformLocation(prog, 'uEarlier'), 0);
        context.uniform1i(context.getUniformLocation(prog, 'uLater'), 1);
        context.uniform1i(context.getUniformLocation(prog, 'uMotion'), 2);
        uniformTile = context.getUniformLocation(prog, 'uTile');
        uniformT = context.getUniformLocation(prog, 'uT');
        uniformHasAtlas = context.getUniformLocation(prog, 'uHasAtlas');

        gl = context;
        glProgram = prog;
        texSlots = [t0, t1];
        texAtlas = tAtlas;

        // Load optical flow motion atlas
        const atlasImg = new Image();
        atlasImg.crossOrigin = 'anonymous';
        atlasImg.onload = () => {
          if (disposed || !gl || !texAtlas) return;
          gl.activeTexture(gl.TEXTURE2);
          gl.bindTexture(gl.TEXTURE_2D, texAtlas);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasImg);
          atlasLoaded = true;
        };
        atlasImg.src = MEDIA_ASSETS.motionAtlas;

        return true;
      } catch {
        return false;
      }
    };

    // Attempt WebCodecs + WebGL 2 optical flow path; fall back cleanly to native <video> scrubbing
    let decoder: VideoDecoder | null = null;
    let mp4Bytes: Uint8Array | null = null;
    let sampleOffsets: number[] = [];
    let mp4Fps = BASE_FPS;
    let currentWantedSample = 0;

    const ensureNativeVideo = () => {
      useWebCodecs = false;
      canvasEl.style.opacity = '0';
      videoEl.style.opacity = '1';
      if (!videoEl.src) {
        videoEl.src = MEDIA_ASSETS.film;
        videoEl.load();
      }
    };

    const handleVideoLoaded = () => {
      videoReady = true;
      lastVideoFrame = -1;
    };
    videoEl.addEventListener('loadeddata', handleVideoLoaded);

    const requestDecodeAround = (sampleIdx: number) => {
      if (!decoder || !mp4Bytes || decoder.state !== 'configured' || totalSamples === 0) return;
      currentWantedSample = Math.max(0, Math.min(totalSamples - 1, sampleIdx));

      // Evict frames far from playhead
      for (const [key, vf] of frameCache.entries()) {
        if (Math.abs(key - currentWantedSample) > 8) {
          try {
            vf.close();
          } catch {
            // ignore
          }
          frameCache.delete(key);
        }
      }

      const queueOrder = [
        currentWantedSample,
        Math.min(totalSamples - 1, currentWantedSample + 1),
        Math.max(0, currentWantedSample - 1),
        Math.min(totalSamples - 1, currentWantedSample + 2),
      ];

      for (const idx of queueOrder) {
        if (frameCache.has(idx)) continue;
        if (decoder.decodeQueueSize > 3) break;
        const start = sampleOffsets[idx];
        const end = sampleOffsets[idx + 1];
        if (start === undefined || end === undefined || end <= start) continue;
        try {
          const chunk = new EncodedVideoChunk({
            type: 'key',
            timestamp: Math.round((idx * 1_000_000) / mp4Fps) + idx,
            data: mp4Bytes.subarray(start, end),
          });
          decoder.decode(chunk);
        } catch {
          ensureNativeVideo();
          return;
        }
      }
    };

    const bootWebCodecs = async () => {
      if (
        typeof VideoDecoder === 'undefined' ||
        window.location.protocol === 'file:' ||
        !initWebGl()
      ) {
        ensureNativeVideo();
        return;
      }

      try {
        const res = await fetch(MEDIA_ASSETS.film, { mode: 'cors' });
        if (!res.ok || disposed) {
          ensureNativeVideo();
          return;
        }
        const buf = await res.arrayBuffer();
        if (disposed) return;
        const parsed = parseMp4Index(buf);
        if (!parsed || parsed.offsets.length < 10) {
          ensureNativeVideo();
          return;
        }

        mp4Bytes = new Uint8Array(buf);
        sampleOffsets = parsed.offsets;
        totalSamples = parsed.offsets.length - 1;
        mp4Fps = parsed.fps || BASE_FPS;

        const dec = new VideoDecoder({
          output: (vf) => {
            if (disposed) {
              vf.close();
              return;
            }
            // Recover sample index from timestamp low-order tie-breaker
            const approxIdx = Math.round((vf.timestamp * mp4Fps) / 1_000_000);
            const idx = Math.max(0, Math.min(totalSamples - 1, approxIdx));
            const old = frameCache.get(idx);
            if (old) old.close();
            frameCache.set(idx, vf);

            if (idx === 0 && !useWebCodecs) {
              useWebCodecs = true;
              canvasEl.style.opacity = '1';
              videoEl.style.opacity = '0';
              drawFramePairToGl(0, 0);
            }
          },
          error: () => {
            if (!disposed) ensureNativeVideo();
          },
        });

        dec.configure({
          codec: parsed.codec,
          description: parsed.description,
          optimizeForLatency: true,
        });

        decoder = dec;
        requestDecodeAround(0);
      } catch {
        if (!disposed) ensureNativeVideo();
      }
    };

    // Start video src immediately for guaranteed instant playback fallback on every browser
    videoEl.src = MEDIA_ASSETS.film;
    videoEl.load();
    void bootWebCodecs();

    const handleScroll = () => {
      const y = window.scrollY;
      targetPos = Math.min(
        LAST_BASE_FRAME + outroFrames + exitFrames,
        (y - H) * framesPerPx
      );
    };

    const handleResize = () => {
      const prevReveal = introFrames > 0 ? 1 + Math.min(0, pos) / introFrames : 1;
      updateMetrics();
      if (pos < 0) {
        pos = (prevReveal - 1) * introFrames;
      }
      handleScroll();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (isTouch || prefersReducedMotion) return;
      ptrTargetX = (e.clientX / Math.max(1, W)) * 2 - 1;
      ptrTargetY = (e.clientY / Math.max(1, H)) * 2 - 1;
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      ensureNativeVideo();
    };
    canvasEl.addEventListener('webglcontextlost', handleContextLost);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    // Prepare SVG path lengths for script draw animations
    const wmPath = wordmarkPathRef.current;
    const wmLen = wmPath ? wmPath.getTotalLength() : 420;
    if (wmPath) {
      wmPath.style.strokeDasharray = `${wmLen}`;
      wmPath.style.strokeDashoffset = `${wmLen}`;
    }

    const finPath = finaleScriptPathRef.current;
    const finLen = finPath ? finPath.getTotalLength() : 520;
    if (finPath) {
      finPath.style.strokeDasharray = `${finLen}`;
      finPath.style.strokeDashoffset = `${finLen}`;
    }

    // Main RAF loop
    const render = (now: number) => {
      if (disposed) return;
      const dt = Math.min(50, Math.max(1, now - lastTime));
      lastTime = now;

      // Critically damped chase toward targetPos
      const rem = targetPos - pos;
      const rate = pos < 0 ? 0.035 : 0.025;
      if (Math.abs(rem) < 0.035) {
        pos = targetPos;
        vel = 0;
      } else {
        if (vel * rem < 0) vel = 0;
        const accel = rem * rate;
        vel += (accel - vel) * Math.min(1, dt * 0.04);
        let next = pos + vel * (dt / 16.67) * 6;
        // Fallback exponential smooth to guarantee zero overshoot
        next = pos + rem * (1 - Math.exp(-dt * (pos < 0 ? 0.022 : 0.018)));
        if ((pos < 0 && next > 0) || (pos > 0 && next < 0)) next = 0;
        if (
          (pos < LAST_BASE_FRAME && next > LAST_BASE_FRAME) ||
          (pos > LAST_BASE_FRAME && next < LAST_BASE_FRAME)
        ) {
          next = LAST_BASE_FRAME;
        }
        pos = next;
      }

      const reveal = clamp01(1 + Math.min(0, pos) / Math.max(1, introFrames));
      const filmFrame = Math.max(0, Math.min(LAST_BASE_FRAME, pos));
      const outroProg = clamp01((pos - LAST_BASE_FRAME) / Math.max(1, outroFrames));
      const exitProgress = clamp01(
        (pos - LAST_BASE_FRAME - outroFrames) / Math.max(1, exitFrames)
      );
      const isOpen = reveal >= 0.999;

      // Scrub film frame
      if (reveal > 0.001) {
        if (useWebCodecs && totalSamples > 0) {
          const exactSample = (filmFrame / LAST_BASE_FRAME) * (totalSamples - 1);
          const s0 = Math.floor(exactSample);
          const frac = exactSample - s0;
          requestDecodeAround(s0);
          if (!drawFramePairToGl(s0, frac)) {
            // Find nearest cached sample if mid-seek
            let nearest = -1;
            let bestDist = Infinity;
            frameCache.forEach((_, k) => {
              const d = Math.abs(k - s0);
              if (d < bestDist) {
                bestDist = d;
                nearest = k;
              }
            });
            if (nearest >= 0) drawFramePairToGl(nearest, 0);
          }
        } else if (videoReady && !videoEl.seeking) {
          const targetIdx = Math.round(filmFrame * 4) / 4;
          if (Math.abs(targetIdx - lastVideoFrame) >= 0.25) {
            lastVideoFrame = targetIdx;
            const dur = videoEl.duration || LAST_BASE_FRAME / BASE_FPS;
            const targetTime = Math.min(
              Math.max(0, dur - 0.04),
              Math.max(0, (filmFrame / LAST_BASE_FRAME) * dur)
            );
            try {
              videoEl.currentTime = targetTime;
            } catch {
              // ignore seek exceptions
            }
          }
        }
      }

      // Reveal geometry calculations (circle starts gracefully on left side on wide desktop to frame the right RTL gold hero!)
      const isWideHero = W >= 1024;
      const fit = (share: number) => Math.min(1, (W * share) / (0.31 * H));
      const size = isWideHero
        ? Math.min(fit(0.46), (seen * 0.36) / (0.31 * H))
        : Math.min(fit(0.56), (seen * 0.28) / (0.31 * H));
      const startCentreX = isWideHero ? W * 0.35 : W * 0.5;
      const startCentre = isWideHero ? seen * 0.49 : seen * 0.41;
      const startRadius = 0.31 * H * size;
      const startPicH = 0.92 * H * size;
      const startPicTop = startCentre - 0.315 * H * size;

      const growth = Math.hypot(W / 2, H / 2) + 2 - startRadius;
      const liveRadius = startRadius + growth * reveal * reveal;
      const pan = Math.min(
        1,
        reveal * Math.sqrt(Math.max(0, growth) / Math.max(1, Math.abs(H / 2 - startRadius)))
      );
      const liveCentreX = startCentreX + (W / 2 - startCentreX) * smoothstep(0, 0.72, reveal);
      const liveCentreY = startCentre + (H / 2 - startCentre) * pan * pan;
      const picTop = startPicTop * Math.pow(1 - pan * pan, 1.25);
      const spread = Math.min(
        1,
        reveal * Math.sqrt(Math.max(0, growth) / Math.max(1, W / 2 - startRadius))
      );
      const fullHeight = Math.max(H, (W * 9) / 16);
      const zoom =
        1 -
        ((H - startPicH) * Math.pow(1 - pan, 2) +
          (fullHeight - H) * Math.pow(1 - spread, 2)) /
          Math.max(1, fullHeight);

      const away = smoothstep(0, 0.62, reveal);
      const relief = 1 - smoothstep(0, 0.38, reveal);

      // Upright horizontal pan
      let uprightShiftX = 0;
      if (W <= H && isOpen) {
        const focal = sampleUprightFocus(filmFrame);
        const mediaW = Math.max(W, (H * 16) / 9);
        const slack = Math.max(0, (mediaW - W) / 2);
        const desired = (0.5 - focal) * mediaW;
        uprightShiftX = Math.max(-slack, Math.min(slack, desired));
      }

      // Stage open state toggling
      stageEl.style.setProperty('--relief', relief.toFixed(3));
      if (isOpen) {
        stageEl.classList.add('stage-open');
      } else {
        stageEl.classList.remove('stage-open');
      }

      // Exit ball-curl and strike flight
      if (exitProgress > 0.66 && (!strikeActive || strikeDir === -1)) {
        strikeActive = true;
        strikeDir = 1;
        strikeStart = now;
      } else if (exitProgress < 0.58 && strikeActive && strikeDir === 1) {
        strikeDir = -1;
        strikeStart = now;
      }

      if (prefersReducedMotion) {
        flight = exitProgress > 0.66 ? 1 : 0;
      } else if (strikeActive) {
        const tFlight = clamp01((now - strikeStart) / 560);
        flight = strikeDir === 1 ? tFlight : 1 - tFlight;
        if (strikeDir === -1 && tFlight >= 1) {
          strikeActive = false;
          flight = 0;
        }
      }

      if (exitProgress > 0.001) {
        const R = 0.31 * H * fit(0.42);
        const bend = Math.sin(clamp01(exitProgress / 0.42) * (Math.PI / 2));
        const close = smoothstep(0.2, 0.62, exitProgress);
        const curW = W + (2 * R - W) * close;
        const curH = H + (2 * R - H) * close;
        const insetY = (H - curH) / 2;
        const insetX = (W - curW) / 2;
        const topRX = (curW / 2) * close;
        const topRY = R * close;
        const botRX = curW / 2;
        const botRY = bend * 0.6 * H + (R - bend * 0.6 * H) * close;

        stageEl.style.clipPath = `inset(${insetY}px ${insetX}px ${insetY}px ${insetX}px round ${topRX}px ${topRX}px ${botRX}px ${botRX}px / ${topRY}px ${topRY}px ${botRY}px ${botRY}px)`;

        // Ball strike bounce transform
        let tx = 0;
        let ty = 0;
        let rot = 0;
        let sx = 1;
        let sy = 1;
        if (flight > 0) {
          if (flight < 0.22) {
            const p = flight / 0.22;
            const s = Math.sin(p * Math.PI) * 0.13;
            ty = Math.sin(p * Math.PI * 0.5) * 0.035 * H;
            sx = 1 + 0.7 * s;
            sy = 1 - s;
          } else {
            const climb = (flight - 0.22) / 0.78;
            const awayBall = 1 - Math.pow(1 - climb, 1.7);
            tx = 0.09 * W * awayBall;
            ty = -(H / 2 + 1.5 * R) * awayBall;
            rot = 50 * awayBall;
            const stretchT = clamp01(climb / 0.2);
            const s = -0.22 * stretchT;
            sx = 1 + 0.7 * s;
            sy = 1 - s;
          }
        }
        stageEl.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg) scale(${sx}, ${sy})`;
        stageEl.style.visibility = flight >= 0.999 ? 'hidden' : 'visible';

        // Zoom film inside ball toward man on last frame
        const filmScale = 1 + (fit(0.42) - 1) * close;
        const fx = -0.095 * W * close;
        const fy = 0.18 * H * close;
        apertureEl.style.clipPath = 'none';
        apertureEl.style.transform = `translate3d(${uprightShiftX + fx}px, ${fy}px, 0) scale(${filmScale})`;
      } else {
        stageEl.style.clipPath = 'none';
        stageEl.style.transform = 'none';
        stageEl.style.visibility = 'visible';

        if (isOpen) {
          apertureEl.style.clipPath = 'none';
          apertureEl.style.transform = `translate3d(${uprightShiftX}px, 0, 0)`;
        } else {
          apertureEl.style.clipPath = `circle(${liveRadius}px at ${liveCentreX}px ${liveCentreY}px)`;
          apertureEl.style.transform = 'none';
        }
      }

      // Inner video & canvas sizing/positioning (track liveCentreX when opening!)
      const videoOffsetX = isOpen ? 0 : liveCentreX - W / 2;
      const mediaTransform = isOpen
        ? 'translate(-50%, 0) scale(1)'
        : `translate(calc(-50% + ${videoOffsetX}px), ${picTop}px) scale(${zoom})`;
      videoEl.style.transform = mediaTransform;
      canvasEl.style.transform = mediaTransform;

      // Brushed-gold halo ring hugging the live circular film aperture
      const ringEl = goldRingRef.current;
      if (ringEl) {
        if (isOpen || reveal > 0.62) {
          ringEl.style.display = 'none';
        } else {
          ringEl.style.display = 'block';
          const d = liveRadius * 2 + 10;
          ringEl.style.width = `${d}px`;
          ringEl.style.height = `${d}px`;
          ringEl.style.left = `${liveCentreX}px`;
          ringEl.style.top = `${liveCentreY}px`;
          ringEl.style.opacity = String(1 - smoothstep(0.18, 0.58, reveal));
        }
      }

      // Hero luxury copy column fade-out on scroll
      const heroEl = heroCopyRef.current;
      if (heroEl) {
        if (reveal >= 0.45) {
          heroEl.style.display = 'none';
        } else {
          heroEl.style.display = 'flex';
          const p = smoothstep(0, 0.36, reveal);
          heroEl.style.opacity = String(1 - p);
          heroEl.style.transform = `translate3d(${p * 38}px, ${-p * 18}px, 0)`;
        }
      }

      // Gold swooshes fade-out on scroll
      const ribEl = goldRibbonsRef.current;
      if (ribEl) {
        if (isOpen) {
          ribEl.style.display = 'none';
        } else {
          ribEl.style.display = 'block';
          ribEl.style.opacity = String(relief);
        }
      }

      // Hide opening decorations when fully open
      const hideOpen = isOpen ? 'none' : '';
      if (geometryRef.current) {
        geometryRef.current.style.display = hideOpen;
        geometryRef.current.style.opacity = String(0.11 * relief);
      }
      if (embossLeftRef.current) {
        embossLeftRef.current.style.display = 'none';
      }
      if (embossRightRef.current) {
        embossRightRef.current.style.display = 'none';
      }
      if (noteRef.current) {
        noteRef.current.style.display = hideOpen;
        noteRef.current.style.opacity = String(relief);
      }
      if (wordmarkRef.current) {
        wordmarkRef.current.style.display = 'none';
      }

      // Seal stays hidden on wide desktop where the centered top crest leads the layout; shown softly on mobile/tablet
      const sealEl = sealRef.current;
      if (sealEl) {
        if (isOpen || isWideHero) {
          sealEl.style.display = 'none';
        } else {
          sealEl.style.display = '';
          const sealLeft = Math.min(liveCentreX + 0.72 * liveRadius, W - 0.09 * H);
          const sealTop = liveCentreY - 0.72 * liveRadius;
          sealEl.style.left = `${sealLeft}px`;
          sealEl.style.top = `${sealTop}px`;
          sealEl.style.opacity = String(0.95 * (1 - smoothstep(0.35, 0.72, reveal)));
        }
      }

      // Flowers parallax + scroll-away
      if (!isTouch && !prefersReducedMotion && !isOpen) {
        const k = 1 - Math.exp(-0.006 * dt);
        if (Math.abs(ptrTargetX - ptrX) > 0.002) ptrX += (ptrTargetX - ptrX) * k;
        if (Math.abs(ptrTargetY - ptrY) > 0.002) ptrY += (ptrTargetY - ptrY) * k;
      } else if (isOpen) {
        ptrX = 0;
        ptrY = 0;
      }

      if (cornerFlowerWrapRef.current) {
        cornerFlowerWrapRef.current.style.display = hideOpen;
        if (!isOpen) {
          const px = -ptrX * 1.1;
          const py = -ptrY * 1.1;
          cornerFlowerWrapRef.current.style.transform = `translate3d(calc(${-110 * away}% + ${px}vh), calc(${45 * away}% + ${py}vh), 0) rotate(${-24 * away}deg)`;
        }
      }
      if (sideFlowerWrapRef.current) {
        sideFlowerWrapRef.current.style.display = hideOpen;
        if (!isOpen) {
          const px = -ptrX * 2.0;
          const py = -ptrY * 2.0;
          sideFlowerWrapRef.current.style.transform = `translate3d(calc(${125 * away}% + ${px}vh), calc(-50% - ${22 * away}% + ${py}vh), 0) rotate(${16 * away}deg)`;
        }
      }

      // === FINALE ===
      const ending = Math.min(
        1 - Math.min(1, exitProgress / 0.4),
        clamp01(outroProg / 0.72)
      );
      const finaleEl = finaleRef.current;
      if (finaleEl) {
        if (ending <= 0.001) {
          finaleEl.style.visibility = 'hidden';
          finaleEl.style.opacity = '0';
        } else {
          finaleEl.style.visibility = 'visible';
          finaleEl.style.opacity = '1';

          if (finaleTitleRef.current) {
            const p = smoothstep(0.05, 0.42, ending);
            finaleTitleRef.current.style.transform = `translateY(${(1 - p) * 105}%)`;
            finaleTitleRef.current.style.opacity = String(p);
          }

          if (finaleScriptTextRef.current) {
            const sp = smoothstep(0.28, 0.75, ending);
            finaleScriptTextRef.current.style.opacity = String(sp);
            finaleScriptTextRef.current.style.clipPath = `polygon(${100 - sp * 115}% 0, 110% 0, 110% 100%, ${100 - sp * 115}% 100%)`;
          }
          if (finPath) {
            const sp = smoothstep(0.35, 0.9, ending);
            finPath.style.strokeDashoffset = `${finLen * (1 - sp)}`;
          }

          const ruleP = smoothstep(0.1, 0.5, ending);
          if (railRuleLRef.current) {
            railRuleLRef.current.style.transform = `scaleY(${ruleP})`;
          }
          if (railRuleRRef.current) {
            railRuleRRef.current.style.transform = `scaleY(${ruleP})`;
          }
          railItemRefs.current.forEach((el, idx) => {
            if (!el) return;
            const i = idx % 3;
            const ip = smoothstep(0.36 + 0.08 * i, 0.54 + 0.08 * i, ending);
            el.style.opacity = String(ip);
            el.style.transform = `scale(${0.6 + 0.4 * ip})`;
          });

          if (finaleHaloRef.current) {
            const hp = smoothstep(0.1, 0.5, ending);
            const cp = smoothstep(0.1, 0.2, ending);
            finaleHaloRef.current.style.opacity = String(cp);
            finaleHaloRef.current.querySelectorAll('path').forEach((path) => {
              const pLen = path.getTotalLength();
              path.style.strokeDasharray = `${pLen}`;
              path.style.strokeDashoffset = `${pLen * (1 - hp)}`;
            });
          }

          if (finalePatchRef.current) {
            const pp = smoothstep(0.5, 0.66, ending);
            finalePatchRef.current.style.opacity = String(Math.min(1, pp * 2));
            finalePatchRef.current.style.transform = `rotate(8deg) scale(${1.35 - 0.35 * pp})`;
          }

          if (finaleStarRef.current) {
            const stp = smoothstep(0.6, 0.85, ending);
            finaleStarRef.current.style.opacity = String(stp);
            finaleStarRef.current.style.transform = `rotate(${-90 + 90 * stp}deg) scale(${stp})`;
          }

          const totalLines = LEFT_FINALE_LINES.length + RIGHT_FINALE_LINES.length;
          copyLineRefs.current.forEach((span, i) => {
            if (!span) return;
            const start = 0.46 + i * (0.36 / Math.max(1, totalLines - 1));
            const end = start + 0.18;
            const lp = 1 - Math.pow(1 - clamp01((ending - start) / (end - start)), 3);
            span.style.transform = `translateY(${(1 - lp) * 105}%)`;
            span.style.opacity = String(lp);
          });
        }
      }

      // Emit throttled state changes to Navbar
      const toneKey = `${isOpen ? 1 : 0}|${exitProgress > 0.285 ? 1 : 0}|${ending > 0.02 ? 1 : 0}`;
      if (toneKey !== lastEmittedToneKey) {
        lastEmittedToneKey = toneKey;
        onStateChangeRef.current({ reveal, exitProgress, isOpen, ending });
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      videoEl.removeEventListener('loadeddata', handleVideoLoaded);
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);
      try {
        decoder?.close();
      } catch {
        // ignore
      }
      closeAllFrames();
    };
  }, []);

  const mediaBaseClass =
    'absolute left-1/2 top-0 origin-top max-w-none pointer-events-none select-none';
  const mediaSizeStyle: React.CSSProperties = {
    width: 'max(100vw, 177.77778vh)',
    height: 'max(100vh, 56.25vw)',
    objectFit: 'cover',
  };

  return (
    <main
      ref={mainRef}
      className="court relative w-full bg-[#f6f0e0]"
      style={{ overflowX: 'clip' }}
      aria-label="مرّر الصفحة لمتابعة ضربة التنس من اللاعبة إلى لاعب البادل في الملعب المجاور"
    >
      <div
        ref={stageRef}
        className="stage-hero-bg grain-layer sticky top-0 z-[1] h-screen w-full overflow-hidden pointer-events-none text-[#f4ecd6]"
        style={{ willChange: 'transform, clip-path' }}
      >
        <EmbossFilterSvg />

        {/* Measuring box for 100svh */}
        <div
          ref={measureRef}
          className="absolute left-0 top-0 w-0 pointer-events-none"
          style={{ height: '100svh' }}
          aria-hidden="true"
        />

        {/* Hidden legacy emboss refs kept safely */}
        <div ref={embossRightRef} className="hidden" aria-hidden="true" />
        <div ref={embossLeftRef} className="hidden" aria-hidden="true" />

        {/* Stadium floodlight shafts & golden sweeping corner ribbons */}
        <svg
          ref={goldRibbonsRef}
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full z-[3] pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="goldRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#a98124" stopOpacity="0.1" />
              <stop offset="35%" stopColor="#f5df96" stopOpacity="0.95" />
              <stop offset="70%" stopColor="#d9b555" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#8b6918" stopOpacity="0.3" />
            </linearGradient>
            <linearGradient id="goldRibbonL" x1="100%" y1="0%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#a98124" stopOpacity="0.05" />
              <stop offset="45%" stopColor="#f5df96" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#b58d2d" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          {/* Right bottom sweeping gold ribbon */}
          <path
            d="M 860 900 Q 1190 835 1440 715 L 1440 765 Q 1170 865 820 900 Z"
            fill="url(#goldRibbon)"
          />
          {/* Left bottom sweeping gold ribbon */}
          <path
            d="M 0 740 Q 220 845 500 900 L 440 900 Q 190 860 0 778 Z"
            fill="url(#goldRibbonL)"
          />
          {/* Delicate inner gold hairline accent */}
          <path
            d="M 480 868 Q 720 855 960 868"
            fill="none"
            stroke="#d9b555"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
        </svg>

        {/* Right Side Luxury Hero Lockup (RTL matching mockup) */}
        <div
          ref={heroCopyRef}
          className="absolute z-[4] flex flex-col items-center lg:items-start text-center lg:text-right px-6 lg:px-0 inset-x-0 bottom-[13vh] lg:bottom-auto lg:inset-x-auto lg:right-[6vw] lg:top-1/2 lg:-translate-y-1/2 lg:max-w-[38vw]"
          style={{ willChange: 'transform, opacity' }}
        >
          {/* Fine top gold accent bar */}
          <div className="w-[104px] h-[2px] bg-gradient-to-l from-transparent via-[#f5df96] to-transparent lg:from-[#d9b555] lg:to-transparent mb-4" />

          <h1
            className="m-0 font-ruqaa font-bold leading-[1.08] drop-shadow-[0_6px_26px_rgba(0,0,0,0.45)]"
            style={{ fontSize: 'clamp(42px, 5.4vw, 84px)' }}
          >
            <span className="block text-white">نادي بيلاكورتي</span>
            <span className="block text-gold-gradient mt-1">للتنس والبادل</span>
          </h1>

          {/* Curved golden brush underline */}
          <svg
            viewBox="0 0 360 22"
            className="w-[min(320px,68vw)] mt-2.5 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="goldUnderline" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#a98124" stopOpacity="0.1" />
                <stop offset="48%" stopColor="#f5df96" />
                <stop offset="100%" stopColor="#b88e2c" stopOpacity="0.3" />
              </linearGradient>
            </defs>
            <path
              d="M 10 14 Q 180 2 350 13"
              fill="none"
              stroke="url(#goldUnderline)"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>

          <p className="font-ui text-[clamp(14px,1.35vw,19px)] text-[#f4ecd6]/90 mt-2 mb-0 tracking-wide">
            رياضة · لياقة · مجتمع راقٍ
          </p>

          {/* 3 Gold-Circled Feature Pillars */}
          <div className="hidden sm:grid grid-cols-3 items-start gap-0 mt-7 lg:mt-9 w-full max-w-[430px]">
            {[
              { icon: Users, label: 'مجتمع رياضي مميز' },
              { icon: GraduationCap, label: 'أكاديمية متخصصة' },
              { icon: Award, label: 'ملاعب عالمية' },
            ].map(({ icon: Icon, label }, idx) => (
              <div
                key={label}
                className={`flex flex-col items-center text-center px-3 ${
                  idx > 0 ? 'border-r border-[#d9b555]/30' : ''
                }`}
              >
                <div className="w-12 h-12 rounded-full border border-[#d9b555]/85 bg-[#0a2115]/80 flex items-center justify-center mb-2.5 shadow-[0_0_20px_rgba(217,181,85,0.16)]">
                  <Icon className="w-5 h-5 text-[#f5df96]" aria-hidden="true" />
                </div>
                <span className="font-ui text-[12.5px] leading-[1.35] text-[#f4ecd6]/92">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Center Gold Rule + Tennis Ball Emblem + Scroll Cue */}
        <div
          ref={noteRef}
          className="absolute left-1/2 -translate-x-1/2 bottom-[3.2vh] z-[4] text-center flex flex-col items-center gap-1.5 w-full max-w-[680px] px-4"
        >
          <div className="flex items-center justify-center gap-3 w-full">
            <span className="h-[1px] flex-1 max-w-[140px] bg-gradient-to-l from-[#f5df96]/90 to-transparent" />
            <TennisBallEmblem className="w-7 h-7 shrink-0 drop-shadow-[0_3px_10px_rgba(0,0,0,0.45)]" />
            <span className="h-[1px] flex-1 max-w-[140px] bg-gradient-to-r from-[#f5df96]/90 to-transparent" />
          </div>
          <p className="font-editorial text-[clamp(16px,2vh,22px)] text-white m-0 leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
            ملاعب مفتوحة بين النخيل والسرو
          </p>
          <span className="font-ui text-[clamp(12px,1.5vh,14px)] text-[#f5df96] tracking-wide">
            مرّر لأسفل للإرسال وبدء التجربة السينمائية
          </span>
        </div>

        {/* Brushed Gold Halo Ring hugging the live film aperture circle */}
        <div
          ref={goldRingRef}
          aria-hidden="true"
          className="absolute z-[2] rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2"
          style={{
            border: '2px solid rgba(245, 223, 150, 0.72)',
            boxShadow:
              '0 0 0 6px rgba(217, 181, 85, 0.08), 0 0 54px rgba(217, 181, 85, 0.18), inset 0 0 28px rgba(0,0,0,0.3)',
          }}
        />

        {/* Architectural Geometry SVG */}
        <svg
          ref={geometryRef}
          viewBox="-900 -500 1800 1000"
          className="absolute left-1/2 top-0 -translate-x-1/2 pointer-events-none overflow-visible"
          style={{ width: '180vh', height: '100vh', opacity: 0.17 }}
          aria-hidden="true"
        >
          <line
            x1="-3200"
            y1="0"
            x2="3200"
            y2="0"
            stroke="#ffffff"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
          {GEOMETRY_VERTICALS.map((x) => (
            <line
              key={x}
              x1={x}
              y1="0"
              x2={x}
              y2="-600"
              stroke="#ffffff"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {GEOMETRY_BOWL_CENTERS.map((cx) => (
            <g key={cx}>
              <path
                d={`M ${cx - 520} -520 A 520 520 0 0 0 ${cx + 520} -520`}
                fill="none"
                stroke="#ffffff"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={`M ${cx - 198.6} -520 A 520 520 0 0 0 ${cx - 718.6} 0`}
                fill="none"
                stroke="#ffffff"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={`M ${cx + 198.6} -520 A 520 520 0 0 1 ${cx + 718.6} 0`}
                fill="none"
                stroke="#ffffff"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ))}
        </svg>

        {/* Circular Aperture + Video / WebGL2 Optical Flow Canvas */}
        <div
          ref={apertureRef}
          className="absolute inset-0 z-[1] overflow-hidden"
          style={{ willChange: 'clip-path, transform' }}
        >
          <video
            ref={videoRef}
            className={mediaBaseClass}
            style={mediaSizeStyle}
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            poster={MEDIA_ASSETS.cover}
          />
          <canvas
            ref={canvasRef}
            width={1920}
            height={1080}
            className={mediaBaseClass}
            style={{ ...mediaSizeStyle, opacity: 0, transition: 'opacity 0.25s ease' }}
            aria-hidden="true"
          />
        </div>

        {/* Opening Ruq'ah Wordmark inside the circle */}
        <div
          ref={wordmarkRef}
          className="absolute left-1/2 top-1/2 z-[2] text-center text-white select-none pointer-events-none"
          style={{ width: 'calc(52 * var(--o))' }}
        >
          <h1
            aria-label="نادي بيلاكورتي للتنس"
            className="m-0 flex flex-col items-center justify-center leading-none"
          >
            <div ref={wordmarkTextRef} className="w-full" aria-hidden="true">
              <span
                className="font-ruqaa block font-bold text-white drop-shadow-[0_4px_22px_rgba(12,30,18,0.42)]"
                style={{ fontSize: 'calc(10.8 * var(--o))', lineHeight: 1.05 }}
              >
                بيلاكورتي
              </span>
              <span
                className="font-ruqaa block text-[#f4ecd6] mt-[0.5vh] drop-shadow-[0_3px_14px_rgba(12,30,18,0.45)]"
                style={{ fontSize: 'calc(5.2 * var(--o))', lineHeight: 1 }}
              >
                للتنس والبادل
              </span>
            </div>
            <svg
              viewBox="0 0 320 42"
              className="w-[74%] mt-[0.4vh] overflow-visible"
              aria-hidden="true"
            >
              <path
                ref={wordmarkPathRef}
                d="M 290 18 C 215 34, 105 34, 30 16"
                fill="none"
                stroke="#ffffff"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>
          </h1>
        </div>

        {/* Finale Overlay (rests on last frame) */}
        <section
          ref={finaleRef}
          className="absolute inset-0 z-[2] text-white overflow-hidden"
          style={{ visibility: 'hidden', opacity: 0 }}
          aria-label="نادي بيلاكورتي للبادل"
        >
          {/* Mobile bottom scrim for readability */}
          <div
            className="md:hidden absolute inset-x-0 bottom-0 h-[55vh] pointer-events-none"
            style={{
              background:
                'linear-gradient(to bottom, transparent 0%, rgba(9,32,44,0.72) 32%, rgba(9,32,44,0.86) 100%)',
            }}
          />

          {/* Halo around menu logo */}
          <svg
            ref={finaleHaloRef}
            viewBox="0 0 120 120"
            className="finale-halo absolute left-1/2 -translate-x-1/2 pointer-events-none"
            style={{
              top: 'calc(clamp(10px, 1.8vh, 18px) - 18px)',
              width: 'calc(clamp(38px, 5.6vh, 56px) * 1.65)',
              opacity: 0,
            }}
            aria-hidden="true"
          >
            <path
              d="M 18 52 A 42.6 42.6 0 0 1 102 52"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <path
              d="M 102 68 A 42.6 42.6 0 0 1 18 68"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <circle cx="17" cy="60" r="7" fill="none" stroke="#ffffff" strokeWidth="1.5" />
            <circle cx="17" cy="60" r="3.4" fill="#ffffff" />
            <circle cx="103" cy="60" r="7" fill="none" stroke="#ffffff" strokeWidth="1.5" />
            <circle cx="103" cy="60" r="3.4" fill="#ffffff" />
          </svg>

          {/* Left & Right Side Rails */}
          <div
            className="finale-rails hidden md:flex flex-col items-center absolute pointer-events-none"
            style={{
              right: 'calc(3vw - 15px)',
              width: '30px',
              top: 'max(9.5vh, 72px)',
              bottom: 'calc(21.1vw + 3vh + max(60px, 5vw) + 3.5vh)',
            }}
            aria-hidden="true"
          >
            <div
              ref={railRuleRRef}
              className="w-[1.5px] bg-white origin-top flex-1 max-h-[34%]"
              style={{ transform: 'scaleY(0)' }}
            />
            <div
              ref={(el) => {
                railItemRefs.current[0] = el;
              }}
              className="w-[14px] h-[14px] rounded-full border-[1.5px] border-white flex items-center justify-center my-[10px]"
              style={{ opacity: 0 }}
            >
              <div className="w-[5px] h-[5px] rounded-full bg-white" />
            </div>
            <div
              ref={(el) => {
                railItemRefs.current[1] = el;
              }}
              className="w-[28px] border-[1.5px] border-white rounded-[14px] flex items-center justify-center py-3 font-ui text-[13px] tracking-wide"
              style={{
                writingMode: 'vertical-rl',
                background: 'rgb(22 58 84 / 45%)',
                backdropFilter: 'blur(5px)',
                opacity: 0,
              }}
            >
              زوجي
            </div>
            <div
              ref={(el) => {
                railItemRefs.current[2] = el;
              }}
              className="w-[14px] h-[14px] rounded-full border-[1.5px] border-white flex items-center justify-center my-[10px]"
              style={{ opacity: 0 }}
            >
              <div className="w-[5px] h-[5px] rounded-full bg-white" />
            </div>
          </div>

          <div
            className="finale-rails hidden md:flex flex-col items-center absolute pointer-events-none"
            style={{
              left: 'calc(3vw - 15px)',
              width: '30px',
              top: 'max(9.5vh, 72px)',
              bottom: 'calc(21.1vw + 3vh + max(60px, 5vw) + 3.5vh)',
            }}
            aria-hidden="true"
          >
            <div
              ref={railRuleLRef}
              className="w-[1.5px] bg-white origin-top flex-1 max-h-[34%]"
              style={{ transform: 'scaleY(0)' }}
            />
            <div
              ref={(el) => {
                railItemRefs.current[3] = el;
              }}
              className="w-[14px] h-[14px] rounded-full border-[1.5px] border-white flex items-center justify-center my-[10px]"
              style={{ opacity: 0 }}
            >
              <div className="w-[5px] h-[5px] rounded-full bg-white" />
            </div>
            <div
              ref={(el) => {
                railItemRefs.current[4] = el;
              }}
              className="w-[28px] border-[1.5px] border-white rounded-[14px] flex items-center justify-center py-3 font-ui text-[13px] tracking-wide"
              style={{
                writingMode: 'vertical-rl',
                background: 'rgb(22 58 84 / 45%)',
                backdropFilter: 'blur(5px)',
                opacity: 0,
              }}
            >
              زوجي
            </div>
            <div
              ref={(el) => {
                railItemRefs.current[5] = el;
              }}
              className="w-[14px] h-[14px] rounded-full border-[1.5px] border-white flex items-center justify-center my-[10px]"
              style={{ opacity: 0 }}
            >
              <div className="w-[5px] h-[5px] rounded-full bg-white" />
            </div>
          </div>

          {/* Right & Left Copy Columns */}
          <div
            className="absolute right-[5vw] top-[max(11vh,86px)] text-right font-editorial max-w-[34vw] md:max-w-none"
            style={{ fontSize: 'max(14px, 1.35vw)', lineHeight: 1.45 }}
          >
            {LEFT_FINALE_LINES.map((line, i) => (
              <div
                key={i}
                className="overflow-hidden"
                style={{ paddingRight: line.indent === 1 ? '2.5em' : line.indent === 2 ? '4em' : 0 }}
              >
                <span
                  ref={(el) => {
                    copyLineRefs.current[i] = el;
                  }}
                  className="block whitespace-nowrap"
                  style={{ opacity: 0, transform: 'translateY(105%)' }}
                >
                  {line.text}
                </span>
              </div>
            ))}
          </div>

          <div
            className="hidden md:block absolute left-[5vw] top-[24vh] text-right font-editorial"
            style={{ fontSize: 'max(14px, 1.35vw)', lineHeight: 1.45 }}
          >
            {RIGHT_FINALE_LINES.map((line, i) => (
              <div
                key={i}
                className="overflow-hidden"
                style={{
                  paddingRight: line.indent ? '1.8em' : 0,
                  marginTop: line.netGap ? '3.4vh' : 0,
                }}
              >
                <span
                  ref={(el) => {
                    copyLineRefs.current[LEFT_FINALE_LINES.length + i] = el;
                  }}
                  className="block whitespace-nowrap"
                  style={{ opacity: 0, transform: 'translateY(105%)' }}
                >
                  {line.text}
                </span>
              </div>
            ))}
          </div>

          {/* Sweeping Ruq'ah Finale Title */}
          <div className="absolute inset-x-0 bottom-[2.5vw] px-[3.5vw] flex items-end justify-between pointer-events-none">
            <div className="overflow-hidden">
              <h2
                ref={finaleTitleRef}
                aria-label="نادي بادل كلوب"
                className="m-0 font-ruqaa font-bold text-white leading-[0.9] drop-shadow-[0_6px_30px_rgba(0,0,0,0.38)]"
                style={{
                  fontSize: 'clamp(64px, 15vw, 240px)',
                  opacity: 0,
                  transform: 'translateY(105%)',
                }}
              >
                بادل كلوب
              </h2>
            </div>

            <div className="hidden md:flex flex-col items-end relative mb-[1.5vw]">
              <div
                ref={finaleScriptTextRef}
                className="font-ruqaa text-gold-gradient whitespace-nowrap"
                style={{ fontSize: 'clamp(36px, 5.5vw, 88px)', opacity: 0 }}
              >
                بيلاكورتي
              </div>
              <svg viewBox="0 0 280 34" className="w-[18vw] max-w-[260px] overflow-visible">
                <path
                  ref={finaleScriptPathRef}
                  d="M 265 14 C 180 30, 95 28, 15 12"
                  fill="none"
                  stroke="#f5df96"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* Padel badge patch */}
          <img
            ref={finalePatchRef}
            src={MEDIA_ASSETS.padelBadge}
            alt="شارة نادي بيلاكورتي للبادل"
            referrerPolicy="no-referrer"
            className="hidden md:block absolute right-[20vw] bottom-[15vw] w-[7.5vw] max-w-[125px] object-contain pointer-events-none"
            style={{ opacity: 0, transform: 'rotate(8deg) scale(1.35)' }}
          />

          {/* Four-point star */}
          <FourPointStar
            className="finale-star hidden md:block absolute left-[2.8vw] bottom-[2vw] w-[1.6vw] max-w-[28px] text-white"
            style={{ opacity: 0 }}
          />
        </section>

        {/* Opening Club Badge Seal */}
        <img
          ref={sealRef}
          src={MEDIA_ASSETS.clubBadge}
          alt="ختم نادي بيلاكورتي للتنس والبادل"
          referrerPolicy="no-referrer"
          className="absolute z-[3] pointer-events-none select-none object-contain drop-shadow-[0_10px_24px_rgba(0,0,0,0.3)]"
          style={{
            width: 'clamp(74px, 12.6vh, 132px)',
            transform: 'translate(-50%, -50%) rotate(12deg)',
          }}
        />

        {/* Flowers Layer (Corner + Side) tinted subtly into the emerald stadium night */}
        <div
          ref={cornerFlowerWrapRef}
          className="absolute z-[2] pointer-events-none select-none opacity-65"
          style={{
            left: '-5vh',
            bottom: 'calc(100vh - 100dvh - 5vh)',
            width: 'min(48vh, 34vw)',
            transformOrigin: 'bottom left',
            filter: 'brightness(0.76) saturate(0.88)',
          }}
        >
          <img
            src={MEDIA_ASSETS.flowersCorner}
            alt=""
            referrerPolicy="no-referrer"
            className="flower-sway-corner w-full h-auto block"
          />
        </div>

        <div
          ref={sideFlowerWrapRef}
          className="absolute z-[2] pointer-events-none select-none opacity-60"
          style={{
            right: '-5vh',
            top: '56%',
            width: 'min(32vh, 26vw)',
            transformOrigin: 'right center',
            filter: 'brightness(0.72) saturate(0.85)',
          }}
        >
          <img
            src={MEDIA_ASSETS.flowersSide}
            alt=""
            referrerPolicy="no-referrer"
            className="flower-sway-side w-full h-auto block"
          />
        </div>
      </div>
    </main>
  );
};
