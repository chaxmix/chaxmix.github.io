/* Hovering the name in the title card turns the letters into windows onto deep space.
   The stars sit at real distances behind the letters and the cursor is where you're
   standing, so moving across the name shifts near and far stars by different amounts.
   They also drift slowly toward you. In dark mode, where dark letters would sink into the card,
   the windows open onto a white dome of crystal panels instead. You stand behind the middle of
   the room and moving the cursor turns your head. Each panel splits the light into soft
   rainbows, and white light runs along the seams between them.
   The letters themselves never move. Mouse only. No libraries. */
(function () {
  var svg = document.querySelector('.t-intro .wordmark');
  if (!svg || !window.Path2D || !window.DOMMatrix) return;

  /* ---- Knobs ---- */
  var MODE = 'fly',     // 'fly': stars drift toward you while you hover. 'look': they hold still when the cursor does
      DEPTH = .35,      // how far everything shifts with the cursor, and how fast it drifts
      SPACE = '#0e0f12', // the dark mode page background (--bg), in both modes
      COUNT = 2000,
      FAR = 14,         // the most distant stars, as a multiple of your distance to the name
      DOME = {
        split: 13,      // more makes smaller panels
        back: 1.2,      // how far behind the middle of the room you stand, 1 is the opposite wall
        up: .2,         // how far you look up
        color: .25,     // how far the light splits into colors
        vary: .3,       // how differently the panels are tilted
        shimmer: .4,    // how much the light moves by itself
        seam: .045,     // how wide the seams are
        white: '#dfe2ea' // the name while the dome fades in
      };

  var g = svg.querySelector('g'), solid = g.querySelector('path'), h1 = svg.closest('h1');
  var shape = new Path2D(solid.getAttribute('d')), cv = document.createElement('canvas'), c = cv.getContext('2d');
  var calm = matchMedia('(prefers-reduced-motion: reduce)'), PAD = 8;
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;pointer-events:none;opacity:0';
  h1.appendChild(cv);

  var seed = 11;
  function rnd() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
  function between(a, b) { return a + (b - a) * rnd(); }

  // x and y are where a star shows from the middle, in px on a 545px wide name. z is its
  // distance, z0 the distance x and y were set at, m how bright it is, age the seconds since it appeared.
  var stars = [];
  function place(s, age) {
    s.x = between(-420, 420); s.y = between(-150, 150); s.m = Math.pow(rnd(), 5);
    s.z = s.z0 = .2 + (FAR - .2) * Math.pow(rnd(), .8); s.age = age;
    return s;
  }
  function scatter() { for (var i = 0; i < COUNT; i++) stars.push(place({}, 9)); }

  var on = false, shown = 0, toX = 0, toY = 0, eyeX = 0, eyeY = 0, raf = 0, last = 0, k, dpr, W, H, letters;
  // The dome: a ball of 20 triangles, each split into smaller ones and pushed out to the same distance.
  var dome, built = 0;
  function unit(p) { var l = Math.hypot(p[0], p[1], p[2]); return [p[0] / l, p[1] / l, p[2] / l]; }
  function build() {
    var P = (1 + Math.sqrt(5)) / 2, n = DOME.split, seen = {}, v = [], f = [], h = 7;
    var q = [[-1, P, 0], [1, P, 0], [-1, -P, 0], [1, -P, 0], [0, -1, P], [0, 1, P], [0, -1, -P], [0, 1, -P], [P, 0, -1], [P, 0, 1], [-P, 0, -1], [-P, 0, 1]];
    var F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    function vert(p) { p = unit(p); var k = p.map(function (x) { return Math.round(x * 1e4); }).join(); if (seen[k] == null) { seen[k] = v.length; v.push(p); } return seen[k]; }
    F.forEach(function (t) {
      var a = q[t[0]], b = q[t[1]], c = q[t[2]], g = [];
      for (var i = 0; i <= n; i++) { g[i] = []; for (var j = 0; j <= n - i; j++) g[i][j] = vert([0, 1, 2].map(function (x) { return (a[x] * (n - i - j) + b[x] * i + c[x] * j) / n; })); }
      for (i = 0; i < n; i++) for (j = 0; j < n - i; j++) { f.push([g[i][j], g[i + 1][j], g[i][j + 1]]); if (j < n - i - 1) f.push([g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]]); }
    });
    var next = v.map(function () { return []; });
    f = f.map(function (t) {
      t.forEach(function (a, i) { var b = t[(i + 1) % t.length]; if (next[a].indexOf(b) < 0) next[a].push(b); if (next[b].indexOf(a) < 0) next[b].push(a); });
      h = h * 16807 % 2147483647; return { at: t, r: h / 2147483647 };
    });
    dome = { v: v, f: f, next: next, mid: f.map(function (t) { return unit([0, 1, 2].map(function (i) { return t.at.reduce(function (n, x) { return n + v[x][i]; }, 0); })); }) }; built = n; sparks = [];
  }
  // The glass: every panel is a flat piece of crystal, tilted a little differently. Light from soft ribbons behind it
  // bends on the way through, each color by its own amount, which is what makes the rainbow edges.
  var glass; // made on the first hover, 0 when the browser can't
  function cut() {
    var el = document.createElement('canvas'), gl = el.getContext('webgl2', { premultipliedAlpha: false }); if (!gl) return 0;
    var ends = [[gl.VERTEX_SHADER, `#version 300 es
      in vec3 p, m; in vec2 e; uniform vec4 turn; uniform vec4 lens; uniform vec2 size; uniform float back;
      out vec3 P; flat out vec3 M; flat out float R; out float edge; out vec2 at;
      vec3 world(vec3 q) { float x = q.x * turn.x + q.z * turn.y, z = q.z * turn.x - q.x * turn.y; return vec3(x * turn.z - q.y * turn.w, x * turn.w + q.y * turn.z, z); }
      void main() {
        vec3 w = world(p), c = world(m); float z = w.z + back, Y = w.y * lens.x - z * lens.y, Z = z * lens.x + w.y * lens.y;
        P = p; M = m; edge = e.x; R = e.y;
        gl_Position = dot(c.xy, c.xy) + c.z * (c.z + back) < .04 ? vec4(2., 2., 2., 1.) : vec4(2. * lens.z * w.x / size.x, 2. * lens.z * Y / size.y, Z - .24, Z); // only the far wall
        at = vec2(size.x / 2. + w.x / Z * lens.z, size.y / 2. - Y / Z * lens.z);
      }`], [gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float;
      in vec3 P; flat in vec3 M; flat in float R; in float edge; in vec2 at; out vec4 o;
      uniform vec3 eye, spot; uniform float T, color, vary, seam;
      // What white light splits into, all from the brand palette: candy, vermilion, butter, citron, mint, sky, cobalt, lilac
      const vec3 HUE[8] = vec3[8](vec3(1., .431, .745), vec3(1., .463, .345), vec3(1., .745, .314), vec3(.839, .949, .298), vec3(.353, .843, .922), vec3(.275, .765, 1.), vec3(.329, .471, 1.), vec3(.843, .529, 1.));
      // Pale cobalt and sky between the lights, one per area of the dome
      const vec3 SHADE[4] = vec3[4](vec3(.667, .741, 1.), vec3(.722, .808, 1.), vec3(.69, .769, 1.), vec3(.769, .855, 1.));
      float ribbons(vec3 q, float k) { // the light behind the glass
        q += .32 * sin(q.zxy * 2.3 + vec3(T, T * .7 + 2., 4. - T * .5));
        float a = sin(dot(q, vec3(8.2, 5.1, 3.4)) + T + k), b = sin(dot(q, vec3(-5.7, 10.3, 2.9)) - T * .6 + 1.3 + k * 1.2);
        return smoothstep(-.4, .3, a) * .62 + smoothstep(-.35, .5, b) * .5;
      }
      void main() {
        vec3 tilt = fract(R * vec3(97.31, 389.17, 761.53)) - .5, d = normalize(P - eye), n = normalize(-M + tilt * vary * .55), sum = vec3(0), all = vec3(0);
        float slant = dot(P - M, normalize(tilt + .001)) * (6. + 16. * fract(R * 53.7)); // the rainbow runs across each piece in its own direction, tight on some and wide on others
        for (int i = 0; i < 8; i++) { float k = float(i) / 7.; vec3 r = refract(d, n, .8 - k * .1); sum += HUE[i] * ribbons(r * 1.5 + tilt * vary * .7, slant + (k - .5) * 2.6 * color); all += HUE[i]; }
        vec3 l = sum / all; // white wherever every color lands in the same place
        float s1 = smoothstep(-.6, .6, sin(dot(M, vec3(2.7, 1.9, 1.3)) + T * .5)), s2 = smoothstep(-.1, .8, sin(dot(M, vec3(-3.1, 2.3, 2.2)) - T * .4 + 2.)), s3 = smoothstep(.35, .95, sin(dot(M, vec3(4.3, -2.6, 1.7)) + T * .3 + 4.));
        vec3 c = mix(mix(mix(SHADE[0], SHADE[1], s1), SHADE[2], s2), SHADE[3], s3); c /= max(c.r, max(c.g, c.b)); // the shade between ribbons is a soft tint, and tints meet in white, not gray
        c = mix(c, vec3(1), clamp(l, 0., 1.));
        c += (l - dot(l, vec3(.3333))) * 1.7 * color;
        float near = exp(-dot(at - spot.xy, at - spot.xy) / (spot.z * spot.z));
        c = mix(c, vec3(1), near * .28);
        c = mix(c, vec3(1), (1. - smoothstep(0., .22, edge)) * .35); // light gathers at the edge of the glass
        float f = fwidth(edge); c = mix(vec3(1), c, smoothstep(seam - f, seam + f, edge));
        o = vec4(clamp(c, 0., 1.), 1);
      }`]], prog = gl.createProgram();
    ends.forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(prog, s); });
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return 0;
    gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    [['p', 3, 0], ['m', 3, 12], ['e', 2, 24]].forEach(function (a) { var i = gl.getAttribLocation(prog, a[0]); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, a[1], gl.FLOAT, false, 32, a[2]); });
    var spots = {}; ['turn', 'lens', 'size', 'back', 'eye', 'spot', 'T', 'color', 'vary', 'seam'].forEach(function (n) { spots[n] = gl.getUniformLocation(prog, n); });
    return { el: el, gl: gl, at: spots, of: null, n: 0 };
  }
  function shine(cy, sy, ct, st, cp, sp, focal, PX, PY, reach) {
    if (glass === undefined) glass = cut();
    if (!glass || glass.gl.isContextLost()) return false;
    var gl = glass.gl, u = glass.at, w = Math.round(W * dpr), h = Math.round(H * dpr);
    if (glass.of !== dome) { // each panel as a fan of triangles around its middle
      var d = []; dome.f.forEach(function (t, i) { var m = dome.mid[i], c = [0, 1, 2].map(function (j) { return t.at.reduce(function (n, x) { return n + dome.v[x][j]; }, 0) / t.at.length; });
        t.at.forEach(function (x, j) { [[c, 1], [dome.v[x], 0], [dome.v[t.at[(j + 1) % t.at.length]], 0]].forEach(function (q) { d.push.apply(d, q[0].concat(m, q[1], t.r)); }); }); });
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); glass.of = dome; glass.n = d.length / 8;
    }
    if (glass.el.width !== w || glass.el.height !== h) { glass.el.width = w; glass.el.height = h; }
    gl.viewport(0, 0, w, h); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(u.turn, cy, sy, ct, st); gl.uniform4f(u.lens, cp, sp, focal, 0); gl.uniform2f(u.size, W, H); gl.uniform1f(u.back, DOME.back);
    gl.uniform3f(u.eye, DOME.back * sy, 0, -DOME.back * cy); gl.uniform3f(u.spot, PX, PY, reach); gl.uniform1f(u.T, clock * .3 * DOME.shimmer);
    gl.uniform1f(u.color, DOME.color); gl.uniform1f(u.vary, DOME.vary); gl.uniform1f(u.seam, DOME.seam);
    gl.drawArrays(gl.TRIANGLES, 0, glass.n); c.drawImage(glass.el, 0, 0, W, H);
    return true;
  }
  function room() {
    if (built !== DOME.split) build();
    var focal = W * .46, yaw = eyeX / W * 1.5, tilt = .42, pitch = eyeY / H * .5 + DOME.up, back = DOME.back;
    var cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt), cp = Math.cos(pitch), sp = Math.sin(pitch);
    function world(p, R) { var x = p[0] * cy + p[2] * sy, z = p[2] * cy - p[0] * sy, y = p[1]; return [(x * ct - y * st) * R, (x * st + y * ct) * R, z * R]; }
    function see(p) { var x = p[0], y = p[1], z = p[2] + back, Y = y * cp - z * sp, Z = z * cp + y * sp; return Z > .12 ? [W / 2 + x / Z * focal, H / 2 - Y / Z * focal, Z] : 0; }
    function shade(l) { l = Math.max(0, Math.min(1, l)); return 'rgb(' + [141 + 114 * l, 148 + 107 * l, 166 + 89 * l].map(Math.round) + ')'; } // gray to white
    var out = dome.v.map(function (p) { return world(p, 1); }), at = out.map(see), PX = W / 2 + glowX, PY = H / 2 + glowY, reach = 92 * k;
    function near(x, y) { var d = Math.hypot(x - PX, y - PY) / reach; return Math.exp(-d * d); } // 1 at the cursor, 0 far away
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); // the seams: white shows between the panels
    c.lineJoin = c.lineCap = 'round';
    if (!shine(cy, sy, ct, st, cp, sp, focal, PX, PY, reach)) dome.f.forEach(function (t) { // without WebGL the panels are plain white lights
      var a = t.at.map(function (i) { return at[i]; }), x = a.map(function (p) { return p[0]; }), y = a.map(function (p) { return p[1]; });
      if (a.indexOf(0) >= 0 || Math.max.apply(0, x) < 0 || Math.min.apply(0, x) > W || Math.max.apply(0, y) < 0 || Math.min.apply(0, y) > H) return;
      var m = [0, 1, 2].map(function (i) { return t.at.reduce(function (n, x) { return n + out[x][i]; }, 0) / t.at.length; });
      if (m[0] * m[0] + m[1] * m[1] + m[2] * (m[2] + back) < .04) return; // only the far wall, never the back of the near one
      var q = t.at.map(function (x) { return see(out[x].map(function (n, i) { return n + (m[i] - n) * DOME.seam; })); }), o = see(m), R = 0;
      if (q.indexOf(0) >= 0 || !o) return;
      c.beginPath(); q.forEach(function (p, i) { R = Math.max(R, Math.hypot(p[0] - o[0], p[1] - o[1])); if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath();
      // Some panels are brighter than others, they change slowly, the ones by the cursor light up, and the wall dims as it turns away at the sides
      var wave = Math.sin(clock * (.5 + t.r * .7) + t.r * 40), side = 1 - Math.max(0, m[2]);
      var on = Math.min(1, .16 + t.r * t.r * .5 + wave * .28 * DOME.shimmer + near(o[0], o[1]) * .62 - side * .34);
      var g = c.createRadialGradient(o[0], o[1], 0, o[0], o[1], R); g.addColorStop(0, shade(.46 + on * .54)); g.addColorStop(1, shade(.28 + on * .56));
      c.fillStyle = g; c.fill();
    });
    sparks.forEach(function (s) { // light running along the seams, bright at the front and fading behind
      for (var i = 0; i < s.way.length - 1; i++) {
        var a = at[s.way[i]], b = at[s.way[i + 1]], old = s.t - i; if (!a || !b || old <= 0) continue;
        var part = Math.min(1, old), dim = Math.max(0, 1 - Math.max(0, old - 1) / 4.5) * Math.min(1, s.way.length + 3.5 - s.t); if (dim <= 0) continue;
        [[7, .22], [3.6, .5], [1.6, 1]].forEach(function (l) { c.strokeStyle = 'rgba(255,255,255,' + l[1] * dim + ')'; c.lineWidth = l[0] * k; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part); c.stroke(); });
      }
    });
    views = at;
  }

  // Sparks: each picks a corner of the dome you can see and wanders along the seams from there
  var sparks = [], views, clock = 0, glowX = 0, glowY = 0;
  function spark(old) {
    var seen = []; views.forEach(function (p, i) { if (p && p[0] > 0 && p[0] < W && p[1] > -10 && p[1] < H + 10) seen.push(i); });
    if (!seen.length) return { way: [0], t: 99 };
    var way = [seen[Math.floor(Math.random() * seen.length)]], n = 5 + Math.floor(Math.random() * 5);
    while (way.length < n) { var ways = dome.next[way[way.length - 1]].filter(function (x) { return way.indexOf(x) < 0; }); if (!ways.length) break; way.push(ways[Math.floor(Math.random() * ways.length)]); }
    return { way: way, t: old ? -Math.random() * 3 : Math.random() * 6 };
  }
  function glow(dt) {
    clock += dt;
    if (!views || !dome) return;
    while (sparks.length < 9) sparks.push(spark(false));
    sparks = sparks.map(function (s) { s.t += dt * 3.2 * DOME.shimmer * 2; return s.t > s.way.length + 3.5 || s.way.some(function (x) { return x >= views.length; }) ? spark(true) : s; });
  }

  var dark = false;
  function fit() {
    dark = document.documentElement.dataset.theme === 'dark';
    var s = svg.getBoundingClientRect(), h = h1.getBoundingClientRect(), m = g.getScreenCTM();
    var left = s.left - PAD, top = s.top - s.height * .12 - PAD; // the i's dot rises above the svg box
    k = s.width / 545; dpr = Math.min(3, devicePixelRatio || 1);
    W = s.width + PAD * 2; H = s.height * 1.18 + PAD * 2;
    cv.style.left = left - h.left + 'px'; cv.style.top = top - h.top + 'px';
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    letters = new Path2D(); letters.addPath(shape, new DOMMatrix([m.a, 0, 0, m.d, m.e - left, m.f - top]));
  }

  function draw() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    c.save(); c.clip(letters);
    if (dark) { room(); c.restore(); return; }
    c.fillStyle = SPACE; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff';
    stars.forEach(function (s) {
      var near = 1 / (1 + s.z), grow = near * (1 + s.z0) * k;
      var x = W / 2 + s.x * grow + eyeX * (1 - near), y = H / 2 + s.y * grow + eyeY * (1 - near);
      if (x < 0 || x > W || y < 0 || y > H) return;
      var light = Math.min(1, .22 + near * 1.1 + s.m * .6);
      if (MODE === 'fly') light *= Math.min(1, s.age / 1.5) * Math.min(1, s.z / .15); // new stars fade in, close ones fade out
      c.globalAlpha = light;
      c.beginPath(); c.arc(x, y, (.24 + s.m * .5 + near * .7) * k, 0, 6.3); c.fill();
    });
    c.restore();
  }

  function fly(dt) { // a star that passes you or leaves the view starts again somewhere else, so the sky never thins out
    stars.forEach(function (s) {
      s.z -= dt * (.12 + DEPTH * .45); s.age += dt;
      var grow = (1 + s.z0) / (1 + s.z);
      if (s.z < .02 || Math.abs(s.x * grow) > 420 || Math.abs(s.y * grow) > 150) place(s, 0);
    });
  }

  function tick(now) {
    var dt = Math.min(.05, (now - last) / 1000), to = on ? 1 : 0, look = on && !calm.matches ? DEPTH : 0;
    var ease = 1 - Math.exp(-dt * 7), dx = toX * look - eyeX, dy = toY * look - eyeY; last = now;
    eyeX += dx * ease; eyeY += dy * ease;
    shown += (to - shown) * (1 - Math.exp(-dt * 5));
    if (Math.abs(to - shown) < .004) shown = to;
    var flying = (dark ? DOME.shimmer : MODE === 'fly') && shown > 0 && !calm.matches;
    if (flying) { if (dark) glow(dt); else fly(dt); }
    glowX += (toX / .62 - glowX) * ease; glowY += (toY / .7 - glowY) * ease;
    cv.style.opacity = shown;
    // The name itself darkens along with it, so its own color never shows as a rim around the dark letters
    solid.style.fill = shown ? 'color-mix(in srgb, ' + (dark ? DOME.white : SPACE) + ' ' + Math.min(100, shown * 200) + '%, currentColor)' : '';
    if (shown) draw(); else eyeX = eyeY = 0;
    raf = shown !== to || flying || (on && Math.hypot(dx, dy) > .1) ? requestAnimationFrame(tick) : 0;
  }
  function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  h1.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    if (!stars.length) scatter();
    if (!shown) fit();
    var s = svg.getBoundingClientRect();
    toX = (e.clientX - s.left - s.width / 2) * .62; toY = (e.clientY - s.top - s.height / 2) * .7;
    on = true; run();
  });
  h1.addEventListener('pointerleave', function () { on = false; run(); });
  addEventListener('resize', function () { if (shown) { fit(); run(); } });
})();
