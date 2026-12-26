/* =========================================================
   salon de aimant — 詳しい鑑定書用：命式から「景色」を思い描いて描く（SVG・愛新覚羅ゆうはん先生の3ステップ）

   命式の景色の読み方（3つのステップ）
     ① 生まれた季節をみる（月支）
     ② 五行の数を数え、バランスをみる（多い五行は景色の主役に、無い五行は景色から消える）
     ③ 天干・地支それぞれの象意（太陽・山・冷たい水…）を組み合わせ、ひとつの景色にする
   compose() が景色の設計図を作り、draw() が絵の具で塗ったような風景画に仕上げる。
   ========================================================= */
(function () {
  'use strict';

  var S = 400;            // 正方形のキャンバス
  var HZ = 228;           // 地平線

  var MONTH_SEASON = [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3];
  var HOUR_TIME = ['night', 'night', 'dawn', 'dawn', 'morning', 'day', 'day', 'day', 'day', 'evening', 'night', 'night'];

  function makeRng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function f(n) { return Math.round(n * 10) / 10; }

  /* ---------------------------------------------------------
     景色の設計図
     o = { dayStem, stems:[年,月,日,(時)], branches:[...], monthBranch, hourBranch(null可), count:[木火土金水] }
     --------------------------------------------------------- */
  function compose(o) {
    var c = o.count;
    var w = c[0], fi = c[1], e = c[2], m = c[3], wa = c[4];
    var ds = o.dayStem;
    function has(st) { return o.stems.indexOf(st) !== -1; }
    var season = MONTH_SEASON[o.monthBranch];
    var time = o.hourBranch === null || o.hourBranch === undefined ? 'day' : HOUR_TIME[o.hourBranch];
    if (ds === 2 && time === 'night') time = 'dawn';

    var water = 'none';
    if (ds === 8) water = wa >= 3 ? 'sea' : 'river';
    else if (wa >= 4) water = 'sea';
    else if (wa >= 2 || has(8)) water = 'river';
    else if (wa === 1) water = 'pond';

    var ground = 'meadow';
    if (wa >= 3 && e <= 1) ground = 'waterside';
    else if (ds === 5 || has(5) || e >= 3) ground = 'field';
    else if (m >= 3) ground = 'rocky';
    else if (season === 1 && fi >= 3 && wa === 0) ground = 'dry';

    var sun = 'none';
    if (ds === 2 || fi >= 3) sun = 'strong';
    else if (fi >= 1) sun = 'soft';

    return {
      season: season,
      time: time,
      dayStem: ds,
      count: c.slice(),
      water: water,
      ground: ground,
      mountain: ds === 4 || has(4) || e >= 3 ? 'big' : (e >= 1 ? 'range' : 'none'),
      trees: w,
      forest: w >= 3,
      flowers: ds === 1 || has(1) || (w >= 1 && season <= 1),
      sun: sun,
      lamp: ds === 3 || has(3),
      rocks: ds === 6 ? 0 : Math.min(m + (has(6) ? 1 : 0), 4),
      gems: ds === 7 || has(7),
      rain: ds === 9 || has(9),
      snow: season === 3 && fi <= 1,
      cloudy: fi === 0
    };
  }

  /* ---------------------------------------------------------
     色（絵の具のような、少し濃いめの自然色）
     --------------------------------------------------------- */
  var SKY = {
    dawn: ['#7d86c4', '#f6c3a4'],
    morning: ['#6fa9dc', '#f4e4cf'],
    day: ['#4f93d2', '#cfe6f6'],
    evening: ['#6c64a6', '#f2a27c'],
    night: ['#172350', '#43568b']
  };
  var GRASS = [['#8cc265', '#5f9a45'], ['#6eae4c', '#3f8037'], ['#c8a35a', '#9c7a3c'], ['#e9eef3', '#c9d4df']];
  var LEAF = [['#7fbf5e', '#4e8f3c', '#b6dd8a'], ['#4f9a3f', '#2f6e2c', '#86c25f'], ['#e09a3e', '#b4622c', '#f2c45f'], ['#3f6e57', '#28503f', '#6c9a80']];

  var drawCount = 0;

  function draw(o) {
    var L = o.layout || compose(o);
    var uid = 'sb' + (++drawCount) + '-';
    var rng = makeRng(o.seed || 1);
    var s = L.season;
    var time = L.time;
    var night = time === 'night';
    var ds = L.dayStem;
    var defs = [];
    var g = [];

    /* ---- 空 ---- */
    var sky = SKY[time].slice();
    if (L.cloudy && !night) sky = ['#8aa3bf', '#e2e8ee'];
    if (s === 3 && !night && !L.cloudy) sky[0] = mix(sky[0], '#9fb3cc', 0.35);
    defs.push('<linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset="1" stop-color="' + sky[1] + '"/></linearGradient>');
    g.push('<rect width="' + S + '" height="' + S + '" fill="url(#sc-sky)"/>');

    if (night) {
      for (var i = 0; i < 46; i++) {
        g.push('<circle cx="' + f(rng() * S) + '" cy="' + f(rng() * 170) + '" r="' + f(0.6 + rng() * 1.4) + '" fill="#fff8de" opacity="' + f(0.5 + rng() * 0.5) + '"/>');
      }
      g.push('<circle cx="318" cy="64" r="46" fill="#fff4cf" opacity=".12"/>');
      g.push('<path d="M318 44 A20 20 0 1 0 318 84 A12 20 0 0 1 318 44 Z" fill="#fdf1c8"/>');
    }

    /* ---- 太陽（火） ---- */
    var sun = null;
    if (L.sun !== 'none' && !night) {
      var big = ds === 2;
      var r = big ? 38 : (L.sun === 'strong' ? 28 : 20);
      if (s === 3) r *= 0.9;
      sun = { x: big ? (L.mountain === 'big' ? 296 : 200) : (time === 'evening' ? 96 : 300), y: { dawn: 176, morning: 104, day: 70, evening: 168 }[time], r: r };
      if (big && time === 'day') sun.y = 82;
      // 丙（太陽）の人は、山や地平線に隠れないよう高めに描く
      if (big) sun.y = Math.min(sun.y, 100);
      var warm = time === 'dawn' || time === 'evening';
      // 印刷しても見えるよう、はっきりした色にする
      var core = warm ? '#f58a4a' : (s === 3 ? '#fbbf3c' : '#fbb42a');
      var rim = warm ? '#e0652e' : '#ec8f1e';
      defs.push('<radialGradient id="sc-glow"><stop offset="0" stop-color="' + core + '" stop-opacity=".85"/><stop offset=".4" stop-color="' + core +
        '" stop-opacity=".28"/><stop offset="1" stop-color="' + core + '" stop-opacity="0"/></radialGradient>');
      g.push('<circle cx="' + sun.x + '" cy="' + sun.y + '" r="' + f(r * 3.6) + '" fill="url(#sc-glow)"/>');
      if (big || L.sun === 'strong') {
        for (var k = 0; k < 12; k++) {
          var a = (Math.PI * 2 * k) / 12 + 0.13;
          g.push('<path d="M' + f(sun.x + Math.cos(a - 0.07) * (r + 6)) + ' ' + f(sun.y + Math.sin(a - 0.07) * (r + 6)) + ' L' + f(sun.x + Math.cos(a) * (r + (k % 2 ? 22 : 34))) + ' ' +
            f(sun.y + Math.sin(a) * (r + (k % 2 ? 22 : 34))) + ' L' + f(sun.x + Math.cos(a + 0.07) * (r + 6)) + ' ' + f(sun.y + Math.sin(a + 0.07) * (r + 6)) +
            ' Z" fill="' + core + '" opacity=".9"/>');
        }
      }
      g.push('<circle cx="' + sun.x + '" cy="' + sun.y + '" r="' + f(r) + '" fill="' + core + '" stroke="' + rim + '" stroke-width="' + (big ? 3 : 2) + '"/>');
      g.push('<circle cx="' + f(sun.x - r * 0.25) + '" cy="' + f(sun.y - r * 0.25) + '" r="' + f(r * 0.5) + '" fill="#fff3c8" opacity=".45"/>');
    }

    /* ---- 雲（水が多いほど雲が増える） ---- */
    if (!night) {
      var nc = L.cloudy ? 5 : Math.min(1 + Math.floor(L.count[4] / 2), 4);
      if (ds === 2) nc = Math.min(nc, 2);
      for (var cl = 0; cl < nc; cl++) {
        var cx = 30 + rng() * 340;
        var cy = 30 + rng() * 90;
        if (sun && Math.abs(cx - sun.x) < sun.r + 70 && Math.abs(cy - sun.y) < sun.r + 40) cx = sun.x < 200 ? 250 + rng() * 120 : 20 + rng() * 110;
        g.push(cloud(cx, cy, 0.7 + rng() * 0.6, L.cloudy));
      }
    }

    /* ---- 山（土） ---- */
    var farCol = night ? '#3c4a78' : (s === 3 ? '#a9b6cf' : ['#8ea7cf', '#7f9fcb', '#a99bc0', '#a9b6cf'][s]);
    g.push(ridge(rng, HZ - 4, 34, farCol, 0.9, 50));
    if (L.mountain === 'big') g.push(bigMountain(s, night, ds === 4, defs));
    if (L.mountain !== 'none') {
      var nearCol = night ? '#2f4a4a' : ['#6f9e62', '#4d8a4c', '#b07a4a', '#8aa0b5'][s];
      g.push(ridge(rng, HZ + 2, L.mountain === 'big' ? 22 : 16, nearCol, 0.95, 60));
    }

    /* ---- 大地 ---- */
    var gc = GRASS[s];
    if (L.ground === 'dry') gc = ['#d9b56d', '#b88f4a'];
    if (L.ground === 'rocky') gc = [mix(gc[0], '#a7a29b', 0.5), mix(gc[1], '#7d7871', 0.5)];
    defs.push('<linearGradient id="sc-gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + gc[0] + '"/><stop offset="1" stop-color="' + gc[1] + '"/></linearGradient>');
    g.push('<path d="M0 ' + HZ + ' Q100 ' + (HZ - 6) + ' 200 ' + (HZ - 1) + ' T400 ' + (HZ - 3) + ' L400 400 L0 400 Z" fill="url(#sc-gr)"' + (night ? ' opacity=".65"' : '') + '/>');

    /* ---- 田畑 ---- */
    if (L.ground === 'field') g.push(fields(s, night, L.water !== 'none'));

    /* ---- 水（大海・川・池・水辺） ---- */
    var wTop = night ? '#3d5590' : (L.cloudy ? '#6e93b6' : '#4f8fcb');
    var wBot = night ? '#24346a' : (s === 3 ? '#7ea6c9' : '#2f6fae');
    defs.push('<linearGradient id="sc-wt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + wTop + '"/><stop offset="1" stop-color="' + wBot + '"/></linearGradient>');
    if (L.water === 'sea' || L.ground === 'waterside') {
      var seaTop = L.water === 'sea' ? HZ : HZ + 24;
      g.push('<path d="M0 ' + seaTop + ' L400 ' + seaTop + ' L400 400 L0 400 Z" fill="url(#sc-wt)"/>');
      for (var wv = 0; wv < 9; wv++) {
        var wy = seaTop + 10 + wv * 18;
        var wd = 'M' + f(-20 + rng() * 30) + ' ' + wy;
        for (var wx = 0; wx < 9; wx++) wd += ' q12 -' + f(3 + wv * 0.5) + ' 24 0 t' + f(16 + rng() * 14) + ' 0';
        g.push('<path d="' + wd + '" stroke="#ffffff" stroke-width="' + f(1.2 + wv * 0.25) + '" fill="none" opacity="' + f(0.25 + wv * 0.05) + '" stroke-linecap="round"/>');
      }
      if (L.ground === 'waterside') {
        g.push('<path d="M0 ' + (HZ + 4) + ' Q120 ' + (HZ + 30) + ' 220 ' + (HZ + 22) + ' T400 ' + (HZ + 18) + ' L400 ' + (HZ - 2) + ' L0 ' + (HZ - 2) + ' Z" fill="' + gc[1] + '"/>');
        g.push('<path d="M0 372 Q60 352 120 362 Q150 372 140 400 L0 400 Z" fill="' + gc[1] + '"/>');
        g.push('<path d="M400 360 Q330 350 300 372 Q290 388 300 400 L400 400 Z" fill="' + gc[0] + '"/>');
      }
    } else if (L.water === 'river') {
      // 遠くの細い流れから、手前でゆったり広がる川へ
      var wide = ds === 8 ? 1.6 : 1;
      var P = [[206, HZ], [150, HZ + 46], [300, HZ + 96], [150, 400]];
      var left = [], right = [];
      for (var ti = 0; ti <= 24; ti++) {
        var tt = ti / 24, u = 1 - tt;
        var px = u * u * u * P[0][0] + 3 * u * u * tt * P[1][0] + 3 * u * tt * tt * P[2][0] + tt * tt * tt * P[3][0];
        var py = u * u * u * P[0][1] + 3 * u * u * tt * P[1][1] + 3 * u * tt * tt * P[2][1] + tt * tt * tt * P[3][1];
        var hw = (1.5 + Math.pow(tt, 1.5) * 62) * wide;
        left.push(f(px - hw) + ' ' + f(py));
        right.unshift(f(px + hw) + ' ' + f(py));
      }
      g.push('<path d="M' + left.join(' L') + ' L' + right.join(' L') + ' Z" fill="url(#sc-wt)"/>');
      g.push('<path d="M' + left.join(' L') + '" stroke="' + (s === 3 ? '#ffffff' : '#e9e2c8') + '" stroke-width="2" fill="none" opacity=".55"/>');
      for (var rs = 0; rs < 6; rs++) {
        var t2 = 0.25 + rs * 0.13, u2 = 1 - t2;
        var rx = u2 * u2 * u2 * P[0][0] + 3 * u2 * u2 * t2 * P[1][0] + 3 * u2 * t2 * t2 * P[2][0] + t2 * t2 * t2 * P[3][0];
        var ry = u2 * u2 * u2 * P[0][1] + 3 * u2 * u2 * t2 * P[1][1] + 3 * u2 * t2 * t2 * P[2][1] + t2 * t2 * t2 * P[3][1];
        var len = 6 + rs * 7;
        g.push('<path d="M' + f(rx - len / 2 + (rng() - 0.5) * 10) + ' ' + f(ry) + ' h' + f(len) + '" stroke="#ffffff" stroke-width="' + f(1.3 + rs * 0.3) + '" stroke-linecap="round" opacity=".6"/>');
      }
    } else if (L.water === 'pond') {
      g.push('<ellipse cx="290" cy="318" rx="84" ry="22" fill="url(#sc-wt)"/>');
      g.push('<path d="M240 314 h34 M290 322 h46 M262 330 h22" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>');
    }
    if (sun && (L.water === 'sea' || L.ground === 'waterside')) {
      for (var gl = 0; gl < 6; gl++) {
        var gy = (L.water === 'sea' ? HZ : HZ + 24) + 8 + gl * 14;
        g.push('<rect x="' + f(sun.x - 18 + gl * 3) + '" y="' + gy + '" width="' + (36 - gl * 6) + '" height="3" rx="1.5" fill="#fff1c9" opacity=".8"/>');
      }
    }

    /* ---- 雪の地面（冬で火が弱い） ---- */
    if (L.snow && L.ground !== 'waterside' && L.water !== 'sea') {
      for (var sh = 0; sh < 6; sh++) {
        g.push('<ellipse cx="' + f(rng() * S) + '" cy="' + f(HZ + 20 + rng() * 150) + '" rx="' + f(30 + rng() * 50) + '" ry="5" fill="#ffffff" opacity=".7"/>');
      }
    }

    /* ---- 岩（金） ---- */
    var rockSpots = [[70, 300], [338, 296], [120, 356], [292, 366]];
    for (var ro = 0; ro < L.rocks; ro++) g.push(rock(rockSpots[ro][0], rockSpots[ro][1], 0.8 + rng() * 0.4, s));

    /* ---- 木々（木） ---- */
    var waterside = L.ground === 'waterside';
    var spots = waterside
      ? [[40, HZ + 14], [92, HZ + 18], [360, HZ + 12], [306, HZ + 16], [140, HZ + 20], [250, HZ + 18], [60, 380], [350, 382]]
      : [[34, HZ + 30], [366, HZ + 26], [84, HZ + 16], [318, HZ + 14], [134, HZ + 8], [268, HZ + 8], [18, HZ + 70], [384, HZ + 74]];
    var nTrees = ds === 0 ? Math.min(L.trees * 2, 6) : Math.min(L.trees * 2, 8);
    if (L.forest) nTrees = Math.max(nTrees, 8);
    var treeList = [];
    for (var t = 0; t < nTrees; t++) treeList.push([spots[t][0] + (rng() - 0.5) * 18, spots[t][1] + (rng() - 0.5) * 6, 0.8 + rng() * 0.45]);
    treeList.sort(function (a, b) { return a[1] - b[1]; });
    treeList.forEach(function (tr) { g.push(tree(tr[0], tr[1], tr[2], s, rng, waterside, night)); });

    /* ---- 主役（日干） ---- */
    if (ds === 0) g.push(bigTree(s, rng, waterside));
    if (ds === 3) g.push(lantern(night, defs));
    if (ds === 6) g.push(bigRock(s));
    if (ds === 7) g.push(crystals(defs));
    if (L.gems && ds !== 7) g.push(gemSparkles(rng));
    if (L.lamp && ds !== 3) g.push(smallLights(rng, night));

    /* ---- 草花（乙・春夏の木） ---- */
    if (L.flowers && !(L.snow && ds !== 1)) g.push(flowers(s, rng, ds === 1 ? 40 : 10, waterside));

    /* ---- 雨（癸）・虹 ---- */
    if (L.rain) {
      if (ds === 9 && !night && sun) {
        var rb = ['#f19a9a', '#f5c27a', '#f3e48a', '#9fd49a', '#8fbde8', '#b39ddb'];
        for (var b = 0; b < rb.length; b++) {
          g.push('<path d="M70 ' + HZ + ' A150 140 0 0 1 370 ' + HZ + '" transform="translate(' + (b * 6) + ' ' + (b * 3) + ')" stroke="' + rb[b] + '" stroke-width="6" fill="none" opacity=".5"/>');
        }
      }
      var nr = ds === 9 ? 90 : 36;
      for (var rn = 0; rn < nr; rn++) {
        var x0 = rng() * (S + 40) - 20;
        var y0 = rng() * (S - 30);
        g.push('<line x1="' + f(x0) + '" y1="' + f(y0) + '" x2="' + f(x0 - 4) + '" y2="' + f(y0 + 14) + '" stroke="' + (night ? '#a9b9e0' : '#7d9fca') +
          '" stroke-width="1.3" stroke-linecap="round" opacity=".55"/>');
      }
    }

    /* ---- 季節の舞うもの ---- */
    if (L.snow || (s === 3 && L.cloudy)) {
      for (var sn = 0; sn < 60; sn++) {
        g.push('<circle cx="' + f(rng() * S) + '" cy="' + f(rng() * S) + '" r="' + f(1.1 + rng() * 2.2) + '" fill="#ffffff" opacity="' + f(0.65 + rng() * 0.35) + '"/>');
      }
    } else if (s === 0 && L.trees > 0) {
      for (var pt = 0; pt < 22; pt++) g.push(petal(rng() * S, rng() * 300, rng() * 180, '#f7c1cf'));
    } else if (s === 2 && L.trees > 0) {
      for (var lf = 0; lf < 16; lf++) g.push(petal(rng() * S, rng() * 300, rng() * 180, rng() > 0.5 ? '#e3893f' : '#efc055'));
    } else if (night && s === 1) {
      for (var ff = 0; ff < 12; ff++) g.push('<circle cx="' + f(rng() * S) + '" cy="' + f(HZ - 40 + rng() * 140) + '" r="2" fill="#fff3a0" opacity=".9"/>');
    }

    /* ---- 絵の具の質感（にじみ・紙の目） ---- */
    defs.push('<filter id="sc-paint" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="' +
      ((o.seed || 1) % 97) + '" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>');
    defs.push('<filter id="sc-grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .36  0 0 0 0 .28  0 0 0 .55 0"/></filter>');
    defs.push('<radialGradient id="sc-vig" cx=".5" cy=".5" r=".72"><stop offset=".6" stop-color="#3a2a1a" stop-opacity="0"/><stop offset="1" stop-color="#3a2a1a" stop-opacity=".22"/></radialGradient>');

    var body = '<g filter="url(#sc-paint)">' + g.join('') + '</g>' +
      '<rect width="' + S + '" height="' + S + '" filter="url(#sc-grain)" opacity=".22"/>' +
      '<rect width="' + S + '" height="' + S + '" fill="url(#sc-vig)"/>';

    return '<svg class="scene-svg" viewBox="0 0 ' + S + ' ' + S + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + (o.label || '命式の景色') + '"><defs>' +
      defs.join('').replace(/sc-/g, uid) + '</defs>' + body.replace(/sc-/g, uid) + '</svg>';
  }

  /* ---------- パーツ ---------- */
  function mix(a, b, t) {
    function p(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
    var x = p(a), y = p(b);
    return '#' + x.map(function (v, i) { var n = Math.round(v + (y[i] - v) * t); return (n < 16 ? '0' : '') + n.toString(16); }).join('');
  }

  function cloud(x, y, k, grey) {
    var top = grey ? '#f1f3f6' : '#ffffff';
    var shade = grey ? '#b7c3d0' : '#d6e2ef';
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + f(k) + ')">' +
      '<ellipse cx="0" cy="8" rx="46" ry="12" fill="' + shade + '"/>' +
      '<circle cx="-24" cy="0" r="15" fill="' + top + '"/><circle cx="0" cy="-8" r="21" fill="' + top + '"/><circle cx="24" cy="-1" r="16" fill="' + top + '"/>' +
      '<ellipse cx="0" cy="6" rx="42" ry="9" fill="' + top + '"/>' +
      '<path d="M-40 9 Q0 20 42 9 Q0 15 -40 9 Z" fill="' + shade + '"/></g>';
  }

  function ridge(rng, baseY, amp, fill, opacity, step) {
    var pts = [];
    for (var x = -40; x <= S + 40; x += step) pts.push([x, baseY - amp * (0.3 + 0.7 * rng())]);
    var d = 'M' + pts[0][0] + ' ' + f(pts[0][1]);
    for (var i = 1; i < pts.length; i++) {
      d += ' Q' + pts[i - 1][0] + ' ' + f(pts[i - 1][1]) + ' ' + f((pts[i - 1][0] + pts[i][0]) / 2) + ' ' + f((pts[i - 1][1] + pts[i][1]) / 2);
    }
    d += ' L' + (S + 40) + ' ' + (baseY + 30) + ' L-40 ' + (baseY + 30) + ' Z';
    return '<path d="' + d + '" fill="' + fill + '" opacity="' + opacity + '"/>';
  }

  function bigMountain(s, night, main, defs) {
    var h = main ? 96 : 128;
    var body = night ? ['#3e507c', '#2b3a5e'] : [['#7fa07a', '#557d5a'], ['#5f8f5a', '#3e6e45'], ['#b48a5c', '#8a6440'], ['#9fb0c6', '#6f829c']][s];
    defs.push('<linearGradient id="sc-mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + body[0] + '"/><stop offset="1" stop-color="' + body[1] + '"/></linearGradient>');
    var out = '<path d="M30 ' + (HZ + 4) + ' Q120 ' + (h + 70) + ' 172 ' + (h + 18) + ' Q200 ' + (h - 10) + ' 228 ' + (h + 18) + ' Q282 ' + (h + 70) + ' 370 ' + (HZ + 4) + ' Z" fill="url(#sc-mt)"/>';
    out += '<path d="M200 ' + (h - 3) + ' Q216 ' + (h + 4) + ' 228 ' + (h + 18) + ' Q282 ' + (h + 70) + ' 370 ' + (HZ + 4) + ' L250 ' + (HZ + 4) + ' Q236 ' + (h + 60) + ' 212 ' + (h + 20) + ' Z" fill="#1d2a3a" opacity=".16"/>';
    if (s === 3 || s === 0) {
      out += '<path d="M176 ' + (h + 14) + ' Q200 ' + (h - 10) + ' 224 ' + (h + 14) + ' L216 ' + (h + 24) + ' L206 ' + (h + 16) + ' L196 ' + (h + 28) + ' L186 ' + (h + 18) + ' Z" fill="#ffffff" opacity="' + (s === 3 ? 0.96 : 0.85) + '"/>';
    }
    return out;
  }

  function fields(s, night, wet) {
    var rows = [['#9fcf6c', '#7ab452'], ['#6fae48', '#4f9038'], ['#e2b852', '#c99a3c'], ['#c2b48c', '#d3c8a6']][s];
    if (wet && s !== 3) rows = [rows[0], mix(rows[1], '#5f9fb0', 0.25)];
    var out = '<g' + (night ? ' opacity=".6"' : '') + '>';
    for (var r = 0; r < 8; r++) {
      var y0 = HZ + 6 + r * r * 2.6 + r * 6;
      var h = 4 + r * 2.4;
      out += '<path d="M-10 ' + f(y0) + ' Q200 ' + f(y0 - 5) + ' 410 ' + f(y0) + ' L410 ' + f(y0 + h) + ' Q200 ' + f(y0 + h - 5) + ' -10 ' + f(y0 + h) + ' Z" fill="' + rows[r % 2] + '"/>';
      if (s === 3) out += '<path d="M-10 ' + f(y0 + h - 1) + ' Q200 ' + f(y0 + h - 6) + ' 410 ' + f(y0 + h - 1) + '" stroke="#ffffff" stroke-width="' + f(1 + r * 0.4) + '" fill="none" opacity=".8"/>';
      if (s === 3) out += '<path d="M-10 ' + f(y0 + 1) + ' Q200 ' + f(y0 - 4) + ' 410 ' + f(y0 + 1) + '" stroke="#a48a6a" stroke-width="1" fill="none" opacity=".5"/>';
      if (s >= 2 && r > 1) {
        // 刈り取ったあとの株（秋・冬の田畑）
        var tick = '';
        for (var x = (r * 13) % 23; x < 410; x += 14 + r * 3) {
          var yy = y0 + h * 0.6 - 5 * (1 - Math.pow((x - 200) / 210, 2));
          tick += 'M' + f(x) + ' ' + f(yy) + ' l' + f(-1 - r * 0.2) + ' ' + f(-2 - r * 0.6) + ' M' + f(x + 2) + ' ' + f(yy) + ' l' + f(1 + r * 0.2) + ' ' + f(-2 - r * 0.6) + ' ';
        }
        out += '<path d="' + tick + '" stroke="' + (s === 3 ? '#8f7a58' : '#a5782c') + '" stroke-width="' + f(0.8 + r * 0.15) + '" fill="none" stroke-linecap="round" opacity=".7"/>';
      }
    }
    return out + '</g>';
  }

  function tree(x, y, k, s, rng, waterside, night) {
    var c = LEAF[s];
    var out = '<g transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + f(k) + ')"' + (night ? ' opacity=".7"' : '') + '>';
    if (waterside) {
      // 水辺の木：水面に張り出す根
      out += '<path d="M-14 6 Q-10 -6 -3 -14 M14 6 Q10 -6 3 -14 M-6 6 Q-4 -4 -1 -12 M6 6 Q4 -4 1 -12" stroke="#6b4e3a" stroke-width="2" fill="none" stroke-linecap="round"/>';
      out += '<ellipse cx="0" cy="8" rx="20" ry="3" fill="#1f4d6b" opacity=".35"/>';
    }
    if (s === 3) {
      out += '<rect x="-2.5" y="-14" width="5" height="16" fill="#6b4e3a"/>' +
        '<path d="M0 -74 L18 -42 L-18 -42 Z M0 -60 L23 -26 L-23 -26 Z M0 -46 L28 -10 L-28 -10 Z" fill="' + c[0] + '"/>' +
        '<path d="M0 -74 L18 -42 L4 -44 Z M0 -60 L23 -26 L6 -28 Z M0 -46 L28 -10 L8 -12 Z" fill="' + c[1] + '"/>' +
        '<path d="M0 -76 L7 -64 L-7 -64 Z M-14 -46 L12 -46 L6 -42 L-8 -42 Z M-18 -30 L16 -30 L8 -26 L-10 -26 Z" fill="#ffffff" opacity=".95"/>';
    } else {
      out += '<path d="M-3.5 4 L-2.5 -34 L2.5 -34 L3.5 4 Z" fill="#6b4e3a"/>' +
        '<circle cx="0" cy="-48" r="22" fill="' + c[1] + '"/>' +
        '<circle cx="-14" cy="-38" r="15" fill="' + c[1] + '"/><circle cx="15" cy="-39" r="16" fill="' + c[0] + '"/>' +
        '<circle cx="-4" cy="-54" r="16" fill="' + c[0] + '"/><circle cx="-9" cy="-58" r="7" fill="' + c[2] + '" opacity=".9"/>' +
        '<circle cx="8" cy="-46" r="5" fill="' + c[2] + '" opacity=".7"/>';
      if (s === 0) {
        for (var i = 0; i < 6; i++) out += '<circle cx="' + f(-16 + rng() * 32) + '" cy="' + f(-64 + rng() * 30) + '" r="2.4" fill="#f7c4d0"/>';
      }
    }
    return out + '</g>';
  }

  function bigTree(s, rng, waterside) {
    var c = LEAF[s];
    var base = HZ + 70;
    var out = '<g>';
    out += '<ellipse cx="200" cy="' + (base + 4) + '" rx="70" ry="8" fill="#1d2a1a" opacity=".2"/>';
    if (waterside) out += '<path d="M168 ' + (base + 6) + ' Q176 ' + (base - 14) + ' 190 ' + (base - 26) + ' M232 ' + (base + 6) + ' Q224 ' + (base - 14) + ' 210 ' + (base - 26) + '" stroke="#5e4331" stroke-width="5" fill="none" stroke-linecap="round"/>';
    out += '<path d="M182 ' + base + ' Q190 ' + (base - 60) + ' 192 150 L208 150 Q210 ' + (base - 60) + ' 220 ' + base + ' Q201 ' + (base - 8) + ' 182 ' + base + ' Z" fill="#6b4e3a"/>';
    out += '<path d="M202 ' + base + ' Q208 ' + (base - 60) + ' 206 150 L200 150 Q202 ' + (base - 60) + ' 196 ' + base + ' Z" fill="#3f2c20" opacity=".35"/>';
    if (s === 3) {
      var br = [[200, 168, 140, 100], [200, 160, 262, 92], [199, 186, 128, 150], [201, 180, 276, 140], [200, 152, 200, 64], [156, 120, 134, 86], [246, 112, 270, 78]];
      br.forEach(function (b, i) {
        out += '<path d="M' + b[0] + ' ' + b[1] + ' Q' + f((b[0] + b[2]) / 2 + (i % 2 ? 10 : -10)) + ' ' + f((b[1] + b[3]) / 2) + ' ' + b[2] + ' ' + b[3] +
          '" stroke="#6b4e3a" stroke-width="' + (i < 5 ? 7 - i : 3) + '" fill="none" stroke-linecap="round"/>' +
          '<path d="M' + f((b[0] + b[2]) / 2) + ' ' + f((b[1] + b[3]) / 2 - 4) + ' l12 -5" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>';
      });
    } else {
      var blobs = [[200, 104, 60, 1], [146, 132, 42, 1], [254, 130, 44, 0], [166, 84, 40, 0], [236, 80, 42, 0], [200, 146, 40, 1], [118, 158, 26, 1], [284, 156, 28, 0], [200, 58, 32, 0], [180, 72, 18, 2], [226, 110, 14, 2], [150, 116, 12, 2]];
      blobs.forEach(function (b) { out += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="' + c[b[3]] + '"/>'; });
      for (var i = 0; i < 16; i++) {
        out += '<circle cx="' + f(130 + rng() * 140) + '" cy="' + f(60 + rng() * 100) + '" r="' + f(2 + rng() * 3) + '" fill="' + (s === 0 ? '#f7c4d0' : c[2]) + '" opacity=".8"/>';
      }
    }
    return out + '</g>';
  }

  function lantern(night, defs) {
    defs.push('<radialGradient id="sc-light"><stop offset="0" stop-color="#ffe3a0" stop-opacity=".95"/><stop offset=".35" stop-color="#ffc870" stop-opacity=".45"/><stop offset="1" stop-color="#ffc870" stop-opacity="0"/></radialGradient>');
    var y = HZ + 46;
    var out = '<circle cx="200" cy="' + (y - 40) + '" r="' + (night ? 120 : 86) + '" fill="url(#sc-light)"/>';
    out += '<g fill="#9d8f82">' +
      '<rect x="176" y="' + (y + 36) + '" width="48" height="10" rx="2"/><rect x="190" y="' + y + '" width="20" height="38"/>' +
      '<rect x="174" y="' + (y - 10) + '" width="52" height="11" rx="2"/>' +
      '<path d="M166 ' + (y - 58) + ' L234 ' + (y - 58) + ' L222 ' + (y - 70) + ' L178 ' + (y - 70) + ' Z"/><path d="M154 ' + (y - 70) + ' Q200 ' + (y - 100) + ' 246 ' + (y - 70) + ' Z"/>' +
      '<circle cx="200" cy="' + (y - 98) + '" r="6"/></g>';
    out += '<rect x="180" y="' + (y - 58) + '" width="40" height="48" fill="#fff0c0"/>' +
      '<rect x="180" y="' + (y - 58) + '" width="40" height="48" fill="none" stroke="#9d8f82" stroke-width="3.5"/>' +
      '<line x1="200" y1="' + (y - 58) + '" x2="200" y2="' + (y - 10) + '" stroke="#9d8f82" stroke-width="2.5"/>' +
      '<path d="M200 ' + (y - 44) + ' q7 10 0 18 q-7 -8 0 -18 Z" fill="#f59b3c"/>';
    return out;
  }

  function smallLights(rng, night) {
    var out = '';
    for (var i = 0; i < 5; i++) {
      var x = 40 + rng() * 320;
      var y = HZ + 20 + rng() * 60;
      out += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + (night ? 10 : 7) + '" fill="#ffd88a" opacity=".35"/><circle cx="' + f(x) + '" cy="' + f(y) + '" r="2.4" fill="#fff2c4"/>';
    }
    return out;
  }

  function rock(x, y, k, s) {
    var top = s === 3 ? '#f4f6f9' : '#d2ccc6';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + f(k) + ')">' +
      '<ellipse cx="0" cy="7" rx="32" ry="5" fill="#2e2a26" opacity=".2"/>' +
      '<path d="M-28 6 Q-30 -12 -12 -20 Q4 -28 20 -15 Q32 -4 28 6 Z" fill="#a8a29c"/>' +
      '<path d="M-12 -20 Q4 -28 20 -15 Q6 -15 -6 -8 Q-16 -10 -12 -20 Z" fill="' + top + '"/>' +
      '<path d="M8 -12 Q24 -6 26 6 L10 6 Z" fill="#6f6a65" opacity=".35"/></g>';
  }

  function bigRock(s) {
    var y = HZ + 74;
    return '<g><ellipse cx="200" cy="' + y + '" rx="118" ry="11" fill="#2e2a26" opacity=".22"/>' +
      '<path d="M90 ' + y + ' Q86 ' + (y - 50) + ' 116 ' + (y - 82) + ' Q150 ' + (y - 122) + ' 204 ' + (y - 126) + ' Q258 ' + (y - 126) + ' 290 ' + (y - 86) + ' Q316 ' + (y - 50) + ' 310 ' + y + ' Z" fill="#a39d97"/>' +
      '<path d="M116 ' + (y - 82) + ' Q150 ' + (y - 122) + ' 204 ' + (y - 126) + ' Q192 ' + (y - 88) + ' 160 ' + (y - 68) + ' Q132 ' + (y - 60) + ' 116 ' + (y - 82) + ' Z" fill="' + (s === 3 ? '#ffffff' : '#d6d1cc') + '"/>' +
      '<path d="M204 ' + (y - 126) + ' Q258 ' + (y - 126) + ' 290 ' + (y - 86) + ' Q316 ' + (y - 50) + ' 310 ' + y + ' L254 ' + y + ' Q262 ' + (y - 66) + ' 204 ' + (y - 126) + ' Z" fill="#4f4a45" opacity=".3"/>' +
      '<path d="M134 ' + (y - 40) + ' Q164 ' + (y - 48) + ' 186 ' + (y - 32) + ' M222 ' + (y - 60) + ' Q246 ' + (y - 66) + ' 262 ' + (y - 50) + '" stroke="#7f7973" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M94 ' + (y - 6) + ' Q126 ' + (y - 16) + ' 154 ' + (y - 4) + ' Q130 ' + (y + 2) + ' 94 ' + y + ' Z" fill="#6f9e58"/></g>';
  }

  function crystals(defs) {
    defs.push('<linearGradient id="sc-cr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#e2d3f3"/><stop offset="1" stop-color="#a990d4"/></linearGradient>');
    var base = HZ + 70;
    var pieces = [[200, base, 28, 122, 0], [160, base + 2, 20, 84, -18], [242, base + 2, 22, 92, 16], [128, base + 4, 15, 54, -32], [272, base + 4, 15, 58, 30]];
    var out = '<ellipse cx="200" cy="' + (base + 6) + '" rx="110" ry="10" fill="#3a2a55" opacity=".22"/>';
    pieces.forEach(function (c) {
      var x = c[0], y = c[1], w = c[2], h = c[3];
      out += '<g transform="rotate(' + c[4] + ' ' + x + ' ' + y + ')">' +
        '<path d="M' + (x - w / 2) + ' ' + y + ' L' + (x - w / 2) + ' ' + (y - h + w) + ' L' + x + ' ' + (y - h) + ' L' + (x + w / 2) + ' ' + (y - h + w) + ' L' + (x + w / 2) + ' ' + y +
        ' Z" fill="url(#sc-cr)" stroke="#ffffff" stroke-width="1.4"/>' +
        '<path d="M' + x + ' ' + (y - h) + ' L' + (x + w / 2) + ' ' + (y - h + w) + ' L' + (x + w / 2) + ' ' + y + ' L' + x + ' ' + y + ' Z" fill="#7d5fb0" opacity=".3"/></g>';
    });
    return out + gemSparkles(makeRng(base), 8, true);
  }

  function gemSparkles(rng, n, center) {
    var out = '';
    n = n || 5;
    for (var i = 0; i < n; i++) {
      var x = center ? 130 + rng() * 140 : 40 + rng() * 320;
      var y = center ? HZ - 60 + rng() * 100 : HZ + 20 + rng() * 140;
      var r = 4 + rng() * 5;
      out += '<path d="M' + f(x) + ' ' + f(y - r) + ' Q' + f(x) + ' ' + f(y) + ' ' + f(x + r) + ' ' + f(y) + ' Q' + f(x) + ' ' + f(y) + ' ' + f(x) + ' ' + f(y + r) +
        ' Q' + f(x) + ' ' + f(y) + ' ' + f(x - r) + ' ' + f(y) + ' Q' + f(x) + ' ' + f(y) + ' ' + f(x) + ' ' + f(y - r) + ' Z" fill="#fff6d6"/>';
    }
    return out;
  }

  function flowers(s, rng, n, waterside) {
    var palette = [['#f39bb5', '#ffffff', '#f7c6d5'], ['#f58f8f', '#c4a6ea', '#ffffff'], ['#e5899d', '#f2c15c', '#ffffff'], ['#d24a5c', '#fff3d6', '#e6788a']][s];
    var leaf = s === 3 ? '#3f6e57' : '#4f8f3c';
    var out = '';
    for (var i = 0; i < n; i++) {
      var x = n > 12 ? 10 + (i / n) * 380 + (rng() - 0.5) * 20 : 20 + rng() * 360;
      var y = (waterside ? 362 : HZ + 70) + rng() * (waterside ? 26 : 96);
      var r = (n > 12 ? 4.5 : 3.4) + rng() * 2.8 + (y - HZ) * 0.012;
      var col = palette[Math.floor(rng() * 3)];
      out += '<path d="M' + f(x) + ' ' + f(y + 20) + ' Q' + f(x - 2) + ' ' + f(y + 9) + ' ' + f(x) + ' ' + f(y) + '" stroke="' + leaf + '" stroke-width="1.6" fill="none"/>' +
        '<ellipse cx="' + f(x - 5) + '" cy="' + f(y + 12) + '" rx="5" ry="2" fill="' + leaf + '" transform="rotate(-30 ' + f(x - 5) + ' ' + f(y + 12) + ')"/>';
      for (var k = 0; k < 5; k++) {
        var a = (Math.PI * 2 * k) / 5;
        out += '<circle cx="' + f(x + Math.cos(a) * r) + '" cy="' + f(y + Math.sin(a) * r) + '" r="' + f(r * 0.78) + '" fill="' + col + '"/>';
      }
      out += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r * 0.5) + '" fill="#f2c94c"/>';
    }
    return out;
  }

  function petal(x, y, rot, col) {
    return '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="3.6" ry="2" fill="' + col + '" opacity=".9" transform="rotate(' + f(rot) + ' ' + f(x) + ' ' + f(y) + ')"/>';
  }

  window.AimantSceneBook = { draw: draw, compose: compose };
})();
