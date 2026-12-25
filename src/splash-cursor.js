/**
 * SplashCursor — Vanilla JS WebGL2 fluid cursor effect
 * Ported from @react-bits/SplashCursor (React → plain JS IIFE)
 * No React, no build tools required — include via <script> tag.
 *
 * Config used:
 *   rainbow: true, size: 1, force: 1, swirl: 3, trail: 1,
 *   clickSplash: true, colors: ["#4f8cff","#2dd4bf","#baff66"]
 */
(function () {
  'use strict';

  /* ─── Quality presets ─────────────────────────────────────── */
  var QUALITY = {
    low:    { sim: 64,  dye: 512,  iterations: 10 },
    medium: { sim: 96,  dye: 1024, iterations: 16 },
    high:   { sim: 128, dye: 1440, iterations: 20 }
  };
  var BLOOM_RESOLUTION  = 256;
  var BLOOM_ITERATIONS  = 4;
  var BLOOM_THRESHOLD   = 0.3;
  var BLOOM_KNEE        = 0.7;

  /* ─── GLSL shaders ────────────────────────────────────────── */
  var VERTEX = [
    '#version 300 es',
    'precision highp float;',
    'in vec2 aPosition;',
    'uniform vec2 texelSize;',
    'out vec2 vUv;',
    'out vec2 vL;',
    'out vec2 vR;',
    'out vec2 vT;',
    'out vec2 vB;',
    'void main() {',
    '  vUv = aPosition * 0.5 + 0.5;',
    '  vL = vUv - vec2(texelSize.x, 0.0);',
    '  vR = vUv + vec2(texelSize.x, 0.0);',
    '  vT = vUv + vec2(0.0, texelSize.y);',
    '  vB = vUv - vec2(0.0, texelSize.y);',
    '  gl_Position = vec4(aPosition, 0.0, 1.0);',
    '}'
  ].join('\n');

  var HEADER = [
    '#version 300 es',
    'precision highp float;',
    'precision highp sampler2D;',
    'in vec2 vUv;',
    'in vec2 vL;',
    'in vec2 vR;',
    'in vec2 vT;',
    'in vec2 vB;',
    'out vec4 outColor;'
  ].join('\n') + '\n';

  var SHADERS = {
    copy: [
      'uniform sampler2D uTexture;',
      'void main() {',
      '  outColor = texture(uTexture, vUv);',
      '}'
    ].join('\n'),

    clear: [
      'uniform sampler2D uTexture;',
      'uniform float value;',
      'void main() {',
      '  outColor = value * texture(uTexture, vUv);',
      '}'
    ].join('\n'),

    splat: [
      'uniform sampler2D uTarget;',
      'uniform float aspectRatio;',
      'uniform vec3 color;',
      'uniform vec2 pointA;',
      'uniform vec2 pointB;',
      'uniform float radius;',
      'void main() {',
      '  vec2 scale = vec2(aspectRatio, 1.0);',
      '  vec2 pa = (vUv - pointA) * scale;',
      '  vec2 ba = (pointB - pointA) * scale;',
      '  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-9), 0.0, 1.0);',
      '  vec2 d = pa - ba * h;',
      '  vec3 base = texture(uTarget, vUv).xyz;',
      '  outColor = vec4(base + exp(-dot(d, d) / radius) * color, 1.0);',
      '}'
    ].join('\n'),

    burst: [
      'uniform sampler2D uTarget;',
      'uniform float aspectRatio;',
      'uniform vec2 point;',
      'uniform float radius;',
      'uniform float strength;',
      'uniform float seed;',
      'void main() {',
      '  vec2 d = (vUv - point) * vec2(aspectRatio, 1.0);',
      '  float distance = length(d);',
      '  vec2 direction = d / max(distance, 0.00001);',
      '  float angle = atan(d.y, d.x);',
      '  float petals = 0.78 + 0.22 * sin(angle * 5.0 + seed) * sin(angle * 3.0 - seed * 1.7);',
      '  vec2 twist = vec2(-direction.y, direction.x) * 0.3 * sin(angle * 4.0 + seed * 2.3);',
      '  float falloff = exp(-dot(d, d) / radius) * distance / sqrt(radius);',
      '  outColor = vec4(texture(uTarget, vUv).xy + (direction * petals + twist) * falloff * strength, 0.0, 1.0);',
      '}'
    ].join('\n'),

    crown: [
      'uniform sampler2D uTarget;',
      'uniform float aspectRatio;',
      'uniform vec2 point;',
      'uniform float radius;',
      'uniform vec3 colorA;',
      'uniform vec3 colorB;',
      'uniform float seed;',
      'void main() {',
      '  vec2 d = (vUv - point) * vec2(aspectRatio, 1.0);',
      '  vec3 ink = exp(-dot(d, d) / (radius * 0.45)) * colorA;',
      '  for (int i = 0; i < 7; i++) {',
      '    float index = float(i);',
      '    float angle = seed + index * 0.8975979 + sin(seed * 3.0 + index * 1.9) * 0.35;',
      '    float reach = sqrt(radius) * (0.75 + 0.45 * fract(sin(seed * 7.1 + index * 3.7) * 43.7));',
      '    float drop = radius * (0.08 + 0.12 * fract(sin(seed * 2.9 + index * 5.3) * 31.9));',
      '    vec2 q = d - vec2(cos(angle), sin(angle)) * reach;',
      '    ink += exp(-dot(q, q) / drop) * mix(colorA, colorB, fract(index * 0.37 + 0.2));',
      '  }',
      '  outColor = vec4(texture(uTarget, vUv).xyz + ink, 1.0);',
      '}'
    ].join('\n'),

    advection: [
      'uniform sampler2D uVelocity;',
      'uniform sampler2D uSource;',
      'uniform vec2 texelSize;',
      'uniform float dt;',
      'uniform float dissipation;',
      'void main() {',
      '  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize;',
      '  outColor = texture(uSource, coord) / (1.0 + dissipation * dt);',
      '}'
    ].join('\n'),

    divergence: [
      'uniform sampler2D uVelocity;',
      'void main() {',
      '  float L = texture(uVelocity, vL).x;',
      '  float R = texture(uVelocity, vR).x;',
      '  float T = texture(uVelocity, vT).y;',
      '  float B = texture(uVelocity, vB).y;',
      '  vec2 C = texture(uVelocity, vUv).xy;',
      '  if (vL.x < 0.0) L = -C.x;',
      '  if (vR.x > 1.0) R = -C.x;',
      '  if (vT.y > 1.0) T = -C.y;',
      '  if (vB.y < 0.0) B = -C.y;',
      '  outColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);',
      '}'
    ].join('\n'),

    curl: [
      'uniform sampler2D uVelocity;',
      'void main() {',
      '  float L = texture(uVelocity, vL).y;',
      '  float R = texture(uVelocity, vR).y;',
      '  float T = texture(uVelocity, vT).x;',
      '  float B = texture(uVelocity, vB).x;',
      '  outColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);',
      '}'
    ].join('\n'),

    vorticity: [
      'uniform sampler2D uVelocity;',
      'uniform sampler2D uCurl;',
      'uniform float curl;',
      'uniform float dt;',
      'void main() {',
      '  float L = texture(uCurl, vL).x;',
      '  float R = texture(uCurl, vR).x;',
      '  float T = texture(uCurl, vT).x;',
      '  float B = texture(uCurl, vB).x;',
      '  float C = texture(uCurl, vUv).x;',
      '  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));',
      '  force /= length(force) + 0.0001;',
      '  force *= curl * C;',
      '  force.y *= -1.0;',
      '  vec2 vel = texture(uVelocity, vUv).xy;',
      '  outColor = vec4(vel + force * dt, 0.0, 1.0);',
      '}'
    ].join('\n'),

    pressure: [
      'uniform sampler2D uPressure;',
      'uniform sampler2D uDivergence;',
      'void main() {',
      '  float L = texture(uPressure, vL).x;',
      '  float R = texture(uPressure, vR).x;',
      '  float T = texture(uPressure, vT).x;',
      '  float B = texture(uPressure, vB).x;',
      '  float C = texture(uPressure, vUv).x;',
      '  float divergence = texture(uDivergence, vUv).x;',
      '  float pressure = (L + R + B + T - divergence) * 0.25;',
      '  outColor = vec4(pressure, 0.0, 0.0, 1.0);',
      '}'
    ].join('\n'),

    gradientSubtract: [
      'uniform sampler2D uPressure;',
      'uniform sampler2D uVelocity;',
      'void main() {',
      '  float L = texture(uPressure, vL).x;',
      '  float R = texture(uPressure, vR).x;',
      '  float T = texture(uPressure, vT).x;',
      '  float B = texture(uPressure, vB).x;',
      '  vec2 velocity = texture(uVelocity, vUv).xy;',
      '  velocity.xy -= vec2(R - L, T - B);',
      '  outColor = vec4(velocity, 0.0, 1.0);',
      '}'
    ].join('\n'),

    bloomPrefilter: [
      'uniform sampler2D uTexture;',
      'uniform vec3 curve;',
      'uniform float threshold;',
      'void main() {',
      '  vec3 c = texture(uTexture, vUv).rgb;',
      '  float br = max(c.r, max(c.g, c.b));',
      '  float rq = clamp(br - curve.x, 0.0, curve.y);',
      '  rq = (rq * rq) * curve.z;',
      '  c *= max(rq, br - threshold) / max(br, 0.0001);',
      '  outColor = vec4(c, 0.0);',
      '}'
    ].join('\n'),

    bloomBlur: [
  'uniform sampler2D uTexture;',
  'uniform vec2 direction;',
  'void main() {',
  '  vec2 texelSize = 1.0 / vec2(textureSize(uTexture, 0));',
  '  vec2 offset = direction * texelSize;',
  '  vec4 color = texture(uTexture, vUv) * 0.40;',
  '  color += texture(uTexture, vUv - offset) * 0.24;',
  '  color += texture(uTexture, vUv + offset) * 0.24;',
  '  color += texture(uTexture, vUv - 2.0 * offset) * 0.06;',
  '  color += texture(uTexture, vUv + 2.0 * offset) * 0.06;',
  '  outColor = color;',
  '}'
].join('\n'),

    bloomFinal: [
      'uniform sampler2D uTexture;',
      'uniform sampler2D uBloom;',
      'uniform float intensity;',
      'void main() {',
      '  vec4 c = texture(uTexture, vUv);',
      '  vec4 bloom = texture(uBloom, vUv);',
      '  c += bloom * intensity;',
      '  float a = max(c.r, max(c.g, c.b));',
      '  outColor = max(c, vec4(0.0));',
      '}'
    ].join('\n'),

    display: [
      'uniform sampler2D uTexture;',
      'uniform float uAlpha;',
      'void main() {',
      '  vec4 c = texture(uTexture, vUv);',
      '  outColor = vec4(c.rgb, c.a * uAlpha);',
      '}'
    ].join('\n')
  };

  /* ─── Helpers ─────────────────────────────────────────────── */
  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function parseColor(hex) {
    hex = hex.replace('#', '');
    if (hex.length === 3) {
      hex = hex.split('').map(function (c) { return c + c; }).join('');
    }
    var num = parseInt(hex, 16);
    return {
      r: ((num >> 16) & 255) / 255,
      g: ((num >> 8)  & 255) / 255,
      b: ( num        & 255) / 255
    };
  }

  function hsv(h, s, v) {
    var i = Math.floor(h * 6);
    var f = h * 6 - i;
    var p = v * (1 - s);
    var q = v * (1 - f * s);
    var t = v * (1 - (1 - f) * s);
    var r, g, b;
    switch (i % 6) {
      case 0: r = v; g = t; b = p; break;
      case 1: r = q; g = v; b = p; break;
      case 2: r = p; g = v; b = t; break;
      case 3: r = p; g = q; b = v; break;
      case 4: r = t; g = p; b = v; break;
      case 5: r = v; g = p; b = q; break;
    }
    return { r: r, g: g, b: b };
  }

  /* ─── Main init ───────────────────────────────────────────── */
  function initSplashCursor(cfg) {
    /* --- defaults --- */
    var settings = {
      rainbow:     cfg.rainbow    !== undefined ? cfg.rainbow    : false,
      size:        cfg.size       !== undefined ? cfg.size       : 1,
      force:       cfg.force      !== undefined ? cfg.force      : 1,
      swirl:       cfg.swirl      !== undefined ? cfg.swirl      : 3,
      trail:       cfg.trail      !== undefined ? cfg.trail      : 1,
      clickSplash: cfg.clickSplash !== undefined ? cfg.clickSplash : false,
      colors:      cfg.colors     || ['#f05a9d', '#4f8cff', '#2dd4bf'],
      colorSpeed:  cfg.colorSpeed !== undefined ? cfg.colorSpeed : 1,
      intensity:   cfg.intensity  !== undefined ? cfg.intensity  : 1,
      momentum:    cfg.momentum   !== undefined ? cfg.momentum   : 1,
      shading:     cfg.shading    !== undefined ? cfg.shading    : 1,
      glow:        cfg.glow       !== undefined ? cfg.glow       : 0,
      quality:     cfg.quality    || 'high',
      intro:       cfg.intro      !== undefined ? cfg.intro      : true,
      contained:   cfg.contained  !== undefined ? cfg.contained  : false,
      theme:       cfg.theme      || 'dark',
      zIndex:      cfg.zIndex     !== undefined ? cfg.zIndex     : 50
    };

    /* --- DOM --- */
    var root   = document.createElement('div');
    root.className = 'splash-cursor';
    root.setAttribute('aria-hidden', 'true');
    root.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:' + settings.zIndex + ';';
    if (settings.contained) {
      root.setAttribute('data-contained', '');
      root.style.position = 'absolute';
    }

    var canvas = document.createElement('canvas');
    canvas.style.cssText = 'display:block;width:100%;height:100%;';
    root.appendChild(canvas);
    document.body.appendChild(root);

    /* --- WebGL2 context --- */
    var gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false });
    if (!gl) {
      var colorBufferFloat = gl.getExtension('EXT_color_buffer_float');

if (!colorBufferFloat) {
  console.warn('[SplashCursor] EXT_color_buffer_float tidak tersedia; efek dinonaktifkan.');
  root.remove();
  return;
}
if (!colorBufferFloat) {
  console.warn('[SplashCursor] Float framebuffer tidak didukung; efek dinonaktifkan.');
  root.remove();
  return;
}
      console.warn('[SplashCursor] WebGL2 not supported — effect disabled.');
      root.remove();
      return;
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    /* --- Compile shaders --- */
    function compileShader(type, src) {
      var shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('[SplashCursor] Shader error:', gl.getShaderInfoLog(shader));
        return null;
      }
      return shader;
    }

    function createProgram(fragSrc) {
      var vert = compileShader(gl.VERTEX_SHADER, VERTEX);
      var frag = compileShader(gl.FRAGMENT_SHADER, HEADER + fragSrc);
      if (!vert || !frag) return null;
      var prog = gl.createProgram();
      gl.attachShader(prog, vert);
      gl.attachShader(prog, frag);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error('[SplashCursor] Link error:', gl.getProgramInfoLog(prog));
        return null;
      }
      /* Cache uniform locations */
      var uniforms = {};
      var n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
      for (var i = 0; i < n; i++) {
        var info = gl.getActiveUniform(prog, i);
        uniforms[info.name] = gl.getUniformLocation(prog, info.name);
      }
      return { prog: prog, uniforms: uniforms };
    }

    /* --- Full-screen quad --- */
    var quadVerts = new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]);
    var quadBuf   = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, quadVerts, gl.STATIC_DRAW);

    var quadVAO = gl.createVertexArray();
    gl.bindVertexArray(quadVAO);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    function blit(target) {
      if (target) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
        gl.viewport(0, 0, target.width, target.height);
      } else {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      gl.bindVertexArray(quadVAO);
      gl.drawArrays(gl.TRIANGLE_FAN, 0, 4);
      gl.bindVertexArray(null);
    }

    /* --- FBO helpers --- */
    function createFBO(w, h, internalFmt, fmt, type, filter) {
      gl.activeTexture(gl.TEXTURE0);
      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, internalFmt, w, h, 0, fmt, type, null);

      var fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);

      return { tex: tex, fbo: fbo, width: w, height: h,
               attach: function (unit) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); return unit; } };
    }

    function createDoubleFBO(w, h, internalFmt, fmt, type, filter) {
      var a = createFBO(w, h, internalFmt, fmt, type, filter);
      var b = createFBO(w, h, internalFmt, fmt, type, filter);
      return {
        width: w, height: h,
        read:  a, write: b,
        swap:  function () { var t = this.read; this.read = this.write; this.write = t; }
      };
    }

    /* --- Resize --- */
    var simW, simH, dyeW, dyeH;
    var velocity, dye, divergence, curl, pressure;
    var bloomFBOs = [];

    /* --- Programs --- */
    var programs = {};
    function loadPrograms() {
      programs.copy             = createProgram(SHADERS.copy);
      programs.clear            = createProgram(SHADERS.clear);
      programs.splat            = createProgram(SHADERS.splat);
      programs.burst            = createProgram(SHADERS.burst);
      programs.crown            = createProgram(SHADERS.crown);
      programs.advection        = createProgram(SHADERS.advection);
      programs.divergence       = createProgram(SHADERS.divergence);
      programs.curl             = createProgram(SHADERS.curl);
      programs.vorticity        = createProgram(SHADERS.vorticity);
      programs.pressure         = createProgram(SHADERS.pressure);
      programs.gradientSubtract = createProgram(SHADERS.gradientSubtract);
      programs.bloomPrefilter   = createProgram(SHADERS.bloomPrefilter);
      programs.bloomBlur        = createProgram(SHADERS.bloomBlur);
      programs.bloomFinal       = createProgram(SHADERS.bloomFinal);
      programs.display          = createProgram(SHADERS.display);
    }

    function use(p) {
      gl.useProgram(p.prog);
      return p.uniforms;
    }

    function initFBOs() {
      var q = QUALITY[settings.quality] || QUALITY.high;
      var ratio = canvas.width / canvas.height;

      simW = q.sim;
      simH = Math.round(q.sim / ratio);
      dyeW = q.dye;
      dyeH = Math.round(q.dye / ratio);

      var halfFloat  = gl.HALF_FLOAT;
      var rg16f      = gl.RG16F;
      var rgba16f    = gl.RGBA16F;
      var rg         = gl.RG;
      var rgba       = gl.RGBA;
      var linear     = gl.LINEAR;
      var nearest    = gl.NEAREST;

      velocity   = createDoubleFBO(simW, simH, rg16f,   rg,   halfFloat, linear);
      dye        = createDoubleFBO(dyeW, dyeH, rgba16f,  rgba, halfFloat, linear);
      divergence = createFBO(simW, simH, gl.R16F, gl.RED, halfFloat, nearest);
      curl       = createFBO(simW, simH, gl.R16F, gl.RED, halfFloat, nearest);
      pressure   = createDoubleFBO(simW, simH, gl.R16F, gl.RED, halfFloat, nearest);

      /* Bloom chain */
      bloomFBOs = [];
      var bw = BLOOM_RESOLUTION, bh = Math.round(BLOOM_RESOLUTION / ratio);
      var bloomSrc = createFBO(bw, bh, rgba16f, rgba, halfFloat, linear);
      bloomFBOs.push(bloomSrc);
      for (var i = 0; i < BLOOM_ITERATIONS; i++) {
        bw = Math.max(1, bw >> 1);
        bh = Math.max(1, bh >> 1);
        bloomFBOs.push(createFBO(bw, bh, rgba16f, rgba, halfFloat, linear));
      }
    }

    /* --- Resize canvas & reinit --- */
    function resize() {
      var w = canvas.clientWidth;
      var h = canvas.clientHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width  = w;
        canvas.height = h;
        initFBOs();
      }
    }

    /* --- Pointer tracking --- */
    var pointers = [];

    function Pointer() {
      this.id       = -1;
      this.x        = 0;  this.y  = 0;
      this.dx       = 0;  this.dy = 0;
      this.moved    = false;
      this.down     = false;
      this.color    = { r: 0, g: 0, b: 0 };
    }

    var mouse = new Pointer();
    mouse.id = -1;
    pointers.push(mouse);

    var colorIndex = 0;
    var hueOffset  = 0;

    function nextColor() {
      if (settings.rainbow) {
        var c = hsv((hueOffset % 1 + 1) % 1, 1, 1);
        hueOffset += 0.01 * settings.colorSpeed;
        return c;
      }
      var hex = settings.colors[colorIndex % settings.colors.length];
      colorIndex++;
      return parseColor(hex);
    }

    /* --- Splat helpers --- */
    function splatSegment(p, x0, y0, x1, y1, radius) {
      var u = programs.splat;
      if (!u) return;
      var uniforms = use(u);
      /* velocity */
      gl.uniform1i(uniforms.uTarget, velocity.read.attach(0));
      gl.uniform1f(uniforms.aspectRatio, canvas.width / canvas.height);
      var dx = (x1 - x0) * settings.force * 12;
      var dy = (y1 - y0) * settings.force * 12;
      gl.uniform2f(uniforms.pointA, x0, y0);
      gl.uniform2f(uniforms.pointB, x1, y1);
      gl.uniform3f(uniforms.color, dx, -dy, 0);
      gl.uniform1f(uniforms.radius, radius);
      blit(velocity.write);
      velocity.swap();
      /* dye */
      gl.uniform1i(uniforms.uTarget, dye.read.attach(0));
      var c = p.color;
      gl.uniform3f(uniforms.color, c.r * settings.intensity, c.g * settings.intensity, c.b * settings.intensity);
      blit(dye.write);
      dye.swap();
    }

    function splatBurst(x, y) {
      var u = programs.burst;
      if (!u) return;
      var uniforms = use(u);
      var seed = Math.random() * Math.PI * 2;
      gl.uniform1i(uniforms.uTarget, velocity.read.attach(0));
      gl.uniform1f(uniforms.aspectRatio, canvas.width / canvas.height);
      gl.uniform2f(uniforms.point, x, y);
      gl.uniform1f(uniforms.radius, 0.005 * settings.size);
      gl.uniform1f(uniforms.strength, settings.force * 8);
      gl.uniform1f(uniforms.seed, seed);
      blit(velocity.write);
      velocity.swap();

      /* Crown dye */
      var uc = programs.crown;
      if (!uc) return;
      var cu = use(uc);
      var c1 = nextColor(), c2 = nextColor();
      gl.uniform1i(cu.uTarget, dye.read.attach(0));
      gl.uniform1f(cu.aspectRatio, canvas.width / canvas.height);
      gl.uniform2f(cu.point, x, y);
      gl.uniform1f(cu.radius, 0.008 * settings.size);
      gl.uniform3f(cu.colorA, c1.r * settings.intensity, c1.g * settings.intensity, c1.b * settings.intensity);
      gl.uniform3f(cu.colorB, c2.r * settings.intensity, c2.g * settings.intensity, c2.b * settings.intensity);
      gl.uniform1f(cu.seed, seed);
      blit(dye.write);
      dye.swap();
    }

    /* --- Simulation step --- */
    var lastTime  = performance.now();
    var introTime = 0;
    var intro     = settings.intro;
    var frameId;

    function step(dt) {
      var q = QUALITY[settings.quality] || QUALITY.high;

      /* Curl */
      var cu = programs.curl;
      if (cu) {
        var uniforms = use(cu);
        gl.uniform2f(uniforms.texelSize, 1 / velocity.width, 1 / velocity.height);
        gl.uniform1i(uniforms.uVelocity, velocity.read.attach(0));
        blit(curl);
      }

      /* Vorticity */
      var vo = programs.vorticity;
      if (vo) {
        uniforms = use(vo);
        gl.uniform2f(uniforms.texelSize, 1 / velocity.width, 1 / velocity.height);
        gl.uniform1i(uniforms.uVelocity, velocity.read.attach(0));
        gl.uniform1i(uniforms.uCurl, curl.attach(1));
        gl.uniform1f(uniforms.curl, settings.swirl * 30);
        gl.uniform1f(uniforms.dt, dt);
        blit(velocity.write);
        velocity.swap();
      }

      /* Divergence */
      var dv = programs.divergence;
      if (dv) {
        uniforms = use(dv);
        gl.uniform2f(uniforms.texelSize, 1 / velocity.width, 1 / velocity.height);
        gl.uniform1i(uniforms.uVelocity, velocity.read.attach(0));
        blit(divergence);
      }

      /* Clear pressure */
      var cl = programs.clear;
      if (cl) {
        uniforms = use(cl);
        gl.uniform1i(uniforms.uTexture, pressure.read.attach(0));
        gl.uniform1f(uniforms.value, 0.8);
        blit(pressure.write);
        pressure.swap();
      }

      /* Pressure iterations */
      var pr = programs.pressure;
      if (pr) {
        uniforms = use(pr);
        gl.uniform2f(uniforms.texelSize, 1 / velocity.width, 1 / velocity.height);
        gl.uniform1i(uniforms.uDivergence, divergence.attach(0));
        for (var i = 0; i < q.iterations; i++) {
          gl.uniform1i(uniforms.uPressure, pressure.read.attach(1));
          blit(pressure.write);
          pressure.swap();
        }
      }

      /* Gradient subtract */
      var gs = programs.gradientSubtract;
      if (gs) {
        uniforms = use(gs);
        gl.uniform2f(uniforms.texelSize, 1 / velocity.width, 1 / velocity.height);
        gl.uniform1i(uniforms.uPressure, pressure.read.attach(0));
        gl.uniform1i(uniforms.uVelocity, velocity.read.attach(1));
        blit(velocity.write);
        velocity.swap();
      }

      /* Advect velocity */
      var adv = programs.advection;
      if (adv) {
        uniforms = use(adv);
        gl.uniform2f(uniforms.texelSize, 1 / velocity.width, 1 / velocity.height);
        gl.uniform1i(uniforms.uVelocity, velocity.read.attach(0));
        gl.uniform1i(uniforms.uSource,   velocity.read.attach(0));
        gl.uniform1f(uniforms.dt, dt);
        gl.uniform1f(uniforms.dissipation, Math.max(0, 1 - settings.trail * 0.005 * dt * 60));
        blit(velocity.write);
        velocity.swap();

        /* Advect dye */
        gl.uniform2f(uniforms.texelSize, 1 / dye.width, 1 / dye.height);
        gl.uniform1i(uniforms.uVelocity, velocity.read.attach(0));
        gl.uniform1i(uniforms.uSource,   dye.read.attach(1));
        gl.uniform1f(uniforms.dissipation, Math.max(0, 1 - settings.trail * 0.002 * dt * 60));
        blit(dye.write);
        dye.swap();
      }
    }

    /* --- Bloom --- */
    function applyBloom(source) {
      if (!settings.glow || bloomFBOs.length < 2) return;
      var knee = BLOOM_THRESHOLD * BLOOM_KNEE;
      var curve = [BLOOM_THRESHOLD - knee, knee * 2, 0.25 / knee];

      var bp = programs.bloomPrefilter;
      if (bp) {
        var uniforms = use(bp);
        gl.uniform3f(uniforms.curve, curve[0], curve[1], curve[2]);
        gl.uniform1f(uniforms.threshold, BLOOM_THRESHOLD);
        gl.uniform1i(uniforms.uTexture, source.attach(0));
        blit(bloomFBOs[0]);
      }

      var bb = programs.bloomBlur;
      if (bb) {
        uniforms = use(bb);
        for (var i = 0; i < bloomFBOs.length - 1; i++) {
          gl.uniform1i(uniforms.uTexture, bloomFBOs[i].attach(0));
          blit(bloomFBOs[i + 1]);
        }
        for (var j = bloomFBOs.length - 2; j >= 0; j--) {
          gl.uniform1i(uniforms.uTexture, bloomFBOs[j + 1].attach(0));
          blit(bloomFBOs[j]);
        }
      }
    }

    /* --- Render --- */
    function render(alpha) {
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      if (settings.glow && programs.bloomFinal) {
        applyBloom(dye.read);
        var bf = programs.bloomFinal;
        var uniforms = use(bf);
        gl.uniform1i(uniforms.uTexture, dye.read.attach(0));
        gl.uniform1i(uniforms.uBloom,   bloomFBOs[0].attach(1));
        gl.uniform1f(uniforms.intensity, settings.glow);
        blit(null);
      } else {
        var dp = programs.display;
        if (dp) {
          var du = use(dp);
          gl.uniform1i(du.uTexture, dye.read.attach(0));
          gl.uniform1f(du.uAlpha,   alpha);
          blit(null);
        }
      }
    }

    /* --- Intro splats --- */
    function doIntro() {
      var n = 5;
      for (var i = 0; i < n; i++) {
        var x  = 0.2 + (i / (n - 1)) * 0.6;
        var y  = 0.3 + Math.sin(i * 1.3) * 0.2;
        var p  = new Pointer();
        p.color = nextColor();
        splatSegment(p, x - 0.04, y, x + 0.04, y, 0.0008 * settings.size);
      }
    }

    /* --- Animation loop --- */
    function frame(now) {
      frameId = requestAnimationFrame(frame);
      var dt  = Math.min((now - lastTime) / 1000, 0.016);
      lastTime = now;

      resize();

      /* Intro fade-in */
      if (intro) {
        introTime += dt;
        if (introTime < 0.5) { doIntro(); }
        else { intro = false; }
      }

      /* Splat active pointers */
      for (var i = 0; i < pointers.length; i++) {
        var p = pointers[i];
        if (p.moved) {
          var nx = p.x  / canvas.width;
          var ny = 1 - p.y / canvas.height;
          var ox = (p.x - p.dx) / canvas.width;
          var oy = 1 - (p.y - p.dy) / canvas.height;
          splatSegment(p, ox, oy, nx, ny, 0.0005 * settings.size);
          p.moved = false;
        }
      }

      step(dt);
      render(1.0);
    }

    /* --- Init --- */
    loadPrograms();
    canvas.width  = canvas.clientWidth  || window.innerWidth;
    canvas.height = canvas.clientHeight || window.innerHeight;
    initFBOs();
    frameId = requestAnimationFrame(frame);

    /* --- Pointer helpers --- */
    function getOrCreatePointer(id) {
      for (var i = 0; i < pointers.length; i++) {
        if (pointers[i].id === id) return pointers[i];
      }
      var p = new Pointer();
      p.id = id;
      p.color = nextColor();
      pointers.push(p);
      return p;
    }

    function updatePointer(p, x, y) {
      p.dx    = x - p.x;
      p.dy    = y - p.y;
      p.x     = x;
      p.y     = y;
      p.moved = Math.abs(p.dx) + Math.abs(p.dy) > 0;
    }

    function toCanvasCoords(x, y) {
      var rect = canvas.getBoundingClientRect();
      return { x: (x - rect.left) * (canvas.width  / rect.width),
               y: (y - rect.top)  * (canvas.height / rect.height) };
    }

    /* --- Event listeners on window so pointer-events:none on overlay is OK --- */
    window.addEventListener('pointermove', function (e) {
      var c = toCanvasCoords(e.clientX, e.clientY);
      var p = e.pointerType === 'touch' ? getOrCreatePointer(e.pointerId) : mouse;
      updatePointer(p, c.x, c.y);
      if (!p.color.r && !p.color.g && !p.color.b) p.color = nextColor();
      p.moved = true;
    }, { passive: true });

    window.addEventListener('pointerdown', function (e) {
      var c = toCanvasCoords(e.clientX, e.clientY);
      var p = e.pointerType === 'touch' ? getOrCreatePointer(e.pointerId) : mouse;
      p.down = true;
      p.color = nextColor();
      if (settings.clickSplash) {
        var nx = c.x / canvas.width;
        var ny = 1 - c.y / canvas.height;
        splatBurst(nx, ny);
      }
    }, { passive: true });

    window.addEventListener('pointerup', function (e) {
      var p = e.pointerType === 'touch' ? getOrCreatePointer(e.pointerId) : mouse;
      p.down  = false;
      p.moved = false;
    }, { passive: true });

    /* Cleanup on context lost */
    canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      cancelAnimationFrame(frameId);
    });
    canvas.addEventListener('webglcontextrestored', function () {
      loadPrograms();
      initFBOs();
      frameId = requestAnimationFrame(frame);
    });
  }

  /* ─── Auto-init on DOMContentLoaded ──────────────────────── */
  function boot() {
    initSplashCursor({
      rainbow:    false,
      size:       0.9,
      force:      0.8,
      swirl:      3,
      trail:      1,
      clickSplash: true,
      colors:     ['#ff640a', '#ffa116', '#e50914'],
      colorSpeed: 0.8,
      intensity:  0.85,
      momentum:   1,
      shading:    1,
      glow:       0.2,
      quality:    'high',
      intro:      false,
      contained:  false,
      theme:      'dark',
      zIndex:     30
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();

