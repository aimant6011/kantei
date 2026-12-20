/* =========================================================
   salon de aimant — 命式から「自然の風景画」を描く（SVG）
   ・日干 → 主役（甲=大樹, 乙=草花, 丙=太陽, 丁=灯火, 戊=山,
           己=田園, 庚=岩, 辛=宝石, 壬=大海, 癸=雨）
   ・月支 → 季節（春・夏・秋・冬）
   ・時支 → 時間帯（夜明け・朝・昼・夕暮れ・夜）
   ・五行の割合 → 景色の要素（木=木々, 火=太陽, 土=山並み, 金=岩と輝き, 水=湖）
   ========================================================= */
(function () {
  'use strict';

  var W = 600;
  var H = 280;
  var HORIZON = 196;

  // 同じ生年月日なら毎回同じ絵になるよう、種つき乱数を使う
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

  var SKY = {
    dawn: ['#b6b0d8', '#f8d6c8'],
    morning: ['#b7d4ec', '#fbeadf'],
    day: ['#a6cbe9', '#f2f8fc'],
    evening: ['#c6a1c5', '#f9d8b5'],
    night: ['#25305a', '#5d6192']
  };
  var HAZE = ['#fde2ec', '#fff5d9', '#f8dcc0', '#eef3fa'];          // 春夏秋冬
  var GROUND = [['#e3eed3', '#cfe2bb'], ['#cde4b6', '#b3d39c'], ['#efdcb5', '#e0c495'], ['#ffffff', '#e9eef6']];
  var FAR_RIDGE = ['#d9cbe0', '#bcd2c9', '#dfc3ae', '#d3dcea'];
  var NEAR_RIDGE = ['#c1d4b5', '#a3c3a7', '#d2ad8e', '#bdc9db'];
  var CROWN = [['#f6c9d3', '#fbe1e7', '#f1b5c4'], ['#93c293', '#b2d6a7', '#7fb084'], ['#eaa877', '#f1c983', '#df8f6a'], null];

  var drawCount = 0;

  function draw(o) {
    var uid = 'sc' + (++drawCount) + '-';   // 同じページに複数の絵があっても色が混ざらないよう、IDを絵ごとに変える
    var rng = makeRng(o.seed || 1);
    var s = o.season;              // 0春 1夏 2秋 3冬
    var time = o.time || 'day';
    var ds = o.dayStem;
    var p = o.percent;             // [木, 火, 土, 金, 水]
    if (ds === 2 && time === 'night') time = 'dawn';   // 太陽が主役のときは夜明けの空に
    var night = time === 'night';
    var defs = [];
    var g = [];

    /* ---- 空 ---- */
    defs.push('<linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + SKY[time][0] +
      '"/><stop offset="1" stop-color="' + SKY[time][1] + '"/></linearGradient>');
    g.push('<rect width="' + W + '" height="' + H + '" fill="url(#sc-sky)"/>');
    g.push('<rect width="' + W + '" height="' + H + '" fill="' + HAZE[s] + '" opacity="' + (night ? 0.08 : 0.28) + '"/>');

    /* ---- 夜空：月と星 ---- */
    if (night) {
      for (var i = 0; i < 38; i++) {
        g.push('<circle cx="' + f(rng() * W) + '" cy="' + f(rng() * 150) + '" r="' + f(0.6 + rng() * 1.3) +
          '" fill="#fffbe8" opacity="' + f(0.5 + rng() * 0.5) + '"/>');
      }
      defs.push('<radialGradient id="sc-moonglow"><stop offset="0" stop-color="#fff7d6" stop-opacity=".55"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></radialGradient>');
      g.push('<circle cx="470" cy="62" r="58" fill="url(#sc-moonglow)"/>');
      g.push('<path d="M470 42 A20 20 0 1 0 470 82 A12 20 0 0 1 470 42 Z" fill="#fdf4d3"/>');
    }

    /* ---- 太陽（火） ---- */
    var fire = p[1];
    var sun = null;
    if (ds === 2) {
      sun = { x: 300, r: 40 };
    } else if (fire > 0 && !night) {
      sun = { x: time === 'evening' ? 130 : 465, r: Math.min(14 + fire * 0.4, 32) };
    }
    if (sun) {
      sun.y = { dawn: 168, morning: 98, day: 60, evening: 160 }[time];
      var warm = time === 'dawn' || time === 'evening';
      var sc = warm ? '#f6b48e' : '#fbd27e';
      defs.push('<radialGradient id="sc-sunglow"><stop offset="0" stop-color="' + sc + '" stop-opacity=".75"/><stop offset=".45" stop-color="' + sc +
        '" stop-opacity=".22"/><stop offset="1" stop-color="' + sc + '" stop-opacity="0"/></radialGradient>');
      g.push('<circle cx="' + sun.x + '" cy="' + sun.y + '" r="' + f(sun.r * 3.4) + '" fill="url(#sc-sunglow)"/>');
      if (ds === 2) {
        for (var k = 0; k < 16; k++) {
          var ang = (Math.PI * 2 * k) / 16;
          var r1 = sun.r + 8;
          var r2 = sun.r + (k % 2 ? 24 : 38);
          g.push('<line x1="' + f(sun.x + Math.cos(ang) * r1) + '" y1="' + f(sun.y + Math.sin(ang) * r1) + '" x2="' + f(sun.x + Math.cos(ang) * r2) +
            '" y2="' + f(sun.y + Math.sin(ang) * r2) + '" stroke="#f9cf7d" stroke-width="3" stroke-linecap="round" opacity=".7"/>');
        }
      }
      g.push('<circle cx="' + sun.x + '" cy="' + sun.y + '" r="' + f(sun.r) + '" fill="' + (warm ? '#f8c39c' : '#fde39f') + '"/>');
      g.push('<circle cx="' + f(sun.x - sun.r * 0.3) + '" cy="' + f(sun.y - sun.r * 0.3) + '" r="' + f(sun.r * 0.45) + '" fill="#fff6de" opacity=".55"/>');
    }

    /* ---- 雲 ---- */
    if (!night) {
      var clouds = fire > 35 || ds === 2 ? 1 : 3;
      for (var c = 0; c < clouds; c++) {
        var cx = 60 + rng() * 480;
        var cy = 30 + rng() * 60;
        var cw = 0.7 + rng() * 0.6;
        g.push('<g opacity=".75" fill="#ffffff"><ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="' + f(34 * cw) + '" ry="' + f(10 * cw) +
          '"/><ellipse cx="' + f(cx - 14 * cw) + '" cy="' + f(cy - 6 * cw) + '" rx="' + f(16 * cw) + '" ry="' + f(10 * cw) +
          '"/><ellipse cx="' + f(cx + 10 * cw) + '" cy="' + f(cy - 9 * cw) + '" rx="' + f(20 * cw) + '" ry="' + f(13 * cw) + '"/></g>');
      }
    }

    /* ---- 山並み（土） ---- */
    var earth = p[2];
    var amp = 18 + earth * 0.9;
    defs.push('<linearGradient id="sc-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (s === 3 ? '#ffffff' : FAR_RIDGE[s]) +
      '"/><stop offset="1" stop-color="' + FAR_RIDGE[s] + '"/></linearGradient>');
    g.push(ridge(rng, HORIZON + 2, amp, 'url(#sc-far)', night ? 0.55 : 0.85));
    g.push(ridge(rng, HORIZON + 6, amp * 0.55, NEAR_RIDGE[s], night ? 0.6 : 0.9));

    /* ---- 主役：山（戊） ---- */
    if (ds === 4) {
      var mTop = ['#c4d6b6', '#a8c7a6', '#d8b896', '#f3f6fb'][s];
      var mBot = ['#8faa8c', '#7c9f84', '#a98a6e', '#a9b8cd'][s];
      defs.push('<linearGradient id="sc-mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + mTop + '"/><stop offset="1" stop-color="' + mBot + '"/></linearGradient>');
      g.push('<path d="M70 206 Q190 140 248 78 Q300 30 352 78 Q410 140 530 206 Z" fill="url(#sc-mt)"/>');
      g.push('<path d="M300 44 Q326 52 352 78 Q410 140 530 206 L360 206 Q340 140 318 96 Z" fill="#5d6b80" opacity=".12"/>');
      if (s === 3 || s === 0) {
        g.push('<path d="M262 66 Q300 30 340 66 L330 78 L316 70 L302 84 L288 72 L274 82 Z" fill="#ffffff" opacity="' + (s === 3 ? 0.95 : 0.8) + '"/>');
      }
    }

    /* ---- 大地 ---- */
    defs.push('<linearGradient id="sc-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + GROUND[s][0] +
      '"/><stop offset="1" stop-color="' + GROUND[s][1] + '"/></linearGradient>');
    g.push('<path d="M0 ' + HORIZON + ' Q150 186 300 194 T600 190 L600 ' + H + ' L0 ' + H + ' Z" fill="url(#sc-ground)"' + (night ? ' opacity=".8"' : '') + '/>');
    if (s === 3) {
      for (var sh = 0; sh < 5; sh++) {
        g.push('<ellipse cx="' + f(rng() * W) + '" cy="' + f(215 + rng() * 55) + '" rx="' + f(40 + rng() * 60) + '" ry="6" fill="#cfdaea" opacity=".45"/>');
      }
    }

    /* ---- 主役：田園（己） ---- */
    if (ds === 5) {
      var rows = [['#cfe3b5', '#e7f0d2'], ['#a9cf8f', '#c9e2ae'], ['#ecd28f', '#e2bd78'], ['#eee8de', '#f9f7f3']][s];
      for (var r = 0; r < 7; r++) {
        var y0 = 204 + r * 11;
        g.push('<path d="M-10 ' + (y0 + 6) + ' Q300 ' + (y0 - 6) + ' 610 ' + (y0 + 6) + ' L610 ' + (y0 + 20) + ' Q300 ' + (y0 + 8) + ' -10 ' + (y0 + 20) +
          ' Z" fill="' + rows[r % 2] + '"/>');
      }
      if (s !== 3) {
        for (var sp = 0; sp < 60; sp++) {
          var sx = rng() * W;
          var sy = 210 + rng() * 66;
          g.push('<path d="M' + f(sx) + ' ' + f(sy) + ' q-2 -5 -5 -6 M' + f(sx) + ' ' + f(sy) + ' q2 -5 5 -6" stroke="' + (s === 2 ? '#c99b4f' : '#7fae6e') +
            '" stroke-width="1.2" fill="none" stroke-linecap="round"/>');
        }
      }
    }

    /* ---- 主役：大海（壬） ---- */
    if (ds === 8) {
      defs.push('<linearGradient id="sc-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9cbe6"/><stop offset="1" stop-color="#6f98c4"/></linearGradient>');
      g.push('<path d="M0 200 Q300 196 600 200 L600 ' + H + ' L0 ' + H + ' Z" fill="url(#sc-sea)"/>');
      for (var wv = 0; wv < 7; wv++) {
        var wy = 210 + wv * 10;
        var wd = 'M-10 ' + wy;
        for (var wx = -10; wx < 610; wx += 40) wd += ' q10 -5 20 0 t20 0';
        g.push('<path d="' + wd + '" stroke="#ffffff" stroke-width="' + f(1 + wv * 0.25) + '" fill="none" opacity="' + f(0.35 + wv * 0.06) + '"/>');
      }
    }

    /* ---- 湖（水） ---- */
    var water = p[4];
    if ((water > 0 || ds === 9) && ds !== 8) {
      var side = [5, 6, 7, 3, 1].indexOf(ds) !== -1;
      var lx = side ? 470 : 300;
      var lrx = Math.min(70 + water * 4, side ? 120 : 280);
      var lry = Math.min(14 + water * 0.35, 30);
      var ly = 250;
      defs.push('<linearGradient id="sc-lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (night ? '#7d86b4' : '#d2e6f4') +
        '"/><stop offset="1" stop-color="' + (night ? '#4d5687' : '#9fc1e0') + '"/></linearGradient>');
      g.push('<ellipse cx="' + lx + '" cy="' + ly + '" rx="' + f(lrx) + '" ry="' + f(lry) + '" fill="url(#sc-lake)"/>');
      for (var rp = 0; rp < 3; rp++) {
        var rw = lrx * (0.6 - rp * 0.15);
        g.push('<path d="M' + f(lx - rw) + ' ' + f(ly - lry * 0.3 + rp * lry * 0.4) + ' h' + f(rw * 0.6) + ' M' + f(lx + rw * 0.1) + ' ' +
          f(ly - lry * 0.1 + rp * lry * 0.4) + ' h' + f(rw * 0.8) + '" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>');
      }
    }
    // 太陽が水面に映る光
    if (sun && (ds === 8 || (water > 0 && !([5, 6, 7, 3, 1].indexOf(ds) !== -1)))) {
      for (var gl = 0; gl < 5; gl++) {
        g.push('<rect x="' + f(sun.x - 14 + gl * 3) + '" y="' + (212 + gl * 11) + '" width="' + (28 - gl * 6) + '" height="2.4" rx="1.2" fill="#fff4d6" opacity=".75"/>');
      }
    }

    /* ---- 岩（金） ---- */
    var metal = p[3];
    var rocks = ds === 6 ? 0 : Math.min(Math.ceil(metal / 12), 4);
    var rockSpots = [[110, 232], [520, 238], [190, 255], [420, 262]];
    for (var ro = 0; ro < rocks; ro++) g.push(rock(rockSpots[ro][0], rockSpots[ro][1], 0.7 + rng() * 0.4));

    /* ---- 木々（木） ---- */
    var wood = p[0];
    var trees = ds === 0 ? Math.min(Math.round(wood / 14), 4) : Math.min(Math.ceil(wood / 9), 6);
    var treeSpots = [[48, 214], [552, 212], [150, 206], [455, 205], [92, 224], [510, 226]];
    for (var t = 0; t < trees; t++) {
      g.push(smallTree(treeSpots[t][0] + (rng() - 0.5) * 16, treeSpots[t][1], 0.75 + rng() * 0.35, s, rng));
    }

    /* ---- 主役 ---- */
    if (ds === 0) g.push(bigTree(s, rng));
    if (ds === 3) g.push(lantern(night, rng, defs));
    if (ds === 6) g.push(bigRock());
    if (ds === 7) g.push(crystals(defs));
    if (ds === 1) g.push(flowers(s, rng, 34));
    else if (wood > 25 && s !== 3) g.push(flowers(s, rng, 8));

    /* ---- 金の輝き ---- */
    var sparkles = ds === 7 ? 9 : Math.min(Math.round(metal / 8), 5);
    for (var sk = 0; sk < sparkles; sk++) {
      var kx = ds === 7 ? 230 + rng() * 140 : 60 + rng() * 480;
      var ky = ds === 7 ? 150 + rng() * 70 : 150 + rng() * 100;
      g.push(sparkle(kx, ky, 3 + rng() * 4));
    }

    /* ---- 雨（癸） ---- */
    if (ds === 9) {
      if (!night) {
        var colors = ['#f4b6b6', '#f7d6a0', '#f6efa6', '#b9dfb7', '#b4d2ef', '#cdb8e6'];
        for (var rb = 0; rb < colors.length; rb++) {
          g.push('<path d="M380 ' + HORIZON + ' A150 140 0 0 1 680 ' + HORIZON + '" transform="translate(' + (-rb * 5) + ' 0)" stroke="' + colors[rb] +
            '" stroke-width="5" fill="none" opacity=".45"/>');
        }
      }
      for (var rn = 0; rn < 70; rn++) {
        var rx = rng() * (W + 60) - 30;
        var ry = rng() * 250;
        g.push('<line x1="' + f(rx) + '" y1="' + f(ry) + '" x2="' + f(rx - 4) + '" y2="' + f(ry + 14) + '" stroke="#8eaed4" stroke-width="1.3" stroke-linecap="round" opacity=".55"/>');
      }
      for (var dp = 0; dp < 9; dp++) {
        var dx = 40 + rng() * 520;
        var dy = 215 + rng() * 55;
        g.push('<path d="M' + f(dx) + ' ' + f(dy) + ' q4 7 0 9 q-4 -2 0 -9 Z" fill="#a9c7e8" opacity=".85"/>');
      }
    }

    /* ---- 季節の舞うもの ---- */
    if (s === 3) {
      for (var sn = 0; sn < 45; sn++) {
        g.push('<circle cx="' + f(rng() * W) + '" cy="' + f(rng() * H) + '" r="' + f(1 + rng() * 2) + '" fill="#ffffff" opacity="' + f(0.6 + rng() * 0.4) + '"/>');
      }
    } else if (s === 0) {
      for (var pt = 0; pt < 18; pt++) {
        g.push('<ellipse cx="' + f(rng() * W) + '" cy="' + f(rng() * 230) + '" rx="3.2" ry="1.8" fill="#f6c3cf" opacity=".85" transform="rotate(' +
          f(rng() * 180) + ')" style="transform-box:fill-box;transform-origin:center"/>');
      }
    } else if (s === 2) {
      for (var lf = 0; lf < 14; lf++) {
        g.push('<ellipse cx="' + f(rng() * W) + '" cy="' + f(rng() * 230) + '" rx="3.6" ry="2" fill="' + (rng() > 0.5 ? '#e59a6b' : '#e9c06d') +
          '" opacity=".85" transform="rotate(' + f(rng() * 180) + ')" style="transform-box:fill-box;transform-origin:center"/>');
      }
    } else if (night) {
      for (var ff = 0; ff < 10; ff++) {
        g.push('<circle cx="' + f(rng() * W) + '" cy="' + f(150 + rng() * 110) + '" r="2" fill="#fff2a8" opacity=".9"/>');
      }
    }

    /* ---- 水彩のようなやわらかい縁 ---- */
    defs.push('<radialGradient id="sc-vig" cx=".5" cy=".5" r=".75"><stop offset=".62" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity=".55"/></radialGradient>');
    g.push('<rect width="' + W + '" height="' + H + '" fill="url(#sc-vig)"/>');

    return '<svg class="scene-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      (o.label || '命式の風景') + '"><defs>' + defs.join('').replace(/sc-/g, uid) + '</defs>' + g.join('').replace(/sc-/g, uid) + '</svg>';
  }

  /* ---------- パーツ ---------- */
  function ridge(rng, baseY, amp, fill, opacity) {
    var pts = [];
    for (var x = -40; x <= W + 40; x += 70) pts.push([x, baseY - amp * (0.35 + 0.65 * rng())]);
    var d = 'M' + pts[0][0] + ' ' + f(pts[0][1]);
    for (var i = 1; i < pts.length; i++) {
      var mx = (pts[i - 1][0] + pts[i][0]) / 2;
      var my = (pts[i - 1][1] + pts[i][1]) / 2;
      d += ' Q' + pts[i - 1][0] + ' ' + f(pts[i - 1][1]) + ' ' + f(mx) + ' ' + f(my);
    }
    d += ' L' + (W + 40) + ' ' + (baseY + 20) + ' L-40 ' + (baseY + 20) + ' Z';
    return '<path d="' + d + '" fill="' + fill + '" opacity="' + opacity + '"/>';
  }

  function smallTree(x, y, k, s, rng) {
    var out = '<g transform="translate(' + f(x) + ' ' + y + ') scale(' + f(k) + ')">';
    if (s === 3) {
      out += '<rect x="-2.5" y="-10" width="5" height="12" fill="#8a7464"/>' +
        '<path d="M0 -62 L17 -30 L-17 -30 Z M0 -48 L21 -14 L-21 -14 Z M0 -34 L25 0 L-25 0 Z" transform="translate(0 -8)" fill="#7c9d90"/>' +
        '<path d="M0 -70 L8 -55 L-8 -55 Z M-12 -40 L12 -40 L6 -36 L-6 -36 Z M-15 -24 L15 -24 L8 -20 L-8 -20 Z" fill="#ffffff" opacity=".95"/>';
    } else {
      var c = CROWN[s];
      out += '<path d="M-3 0 L-2 -30 L2 -30 L3 0 Z" fill="#8f7462"/>' +
        '<circle cx="0" cy="-42" r="18" fill="' + c[0] + '"/><circle cx="-12" cy="-32" r="12" fill="' + c[2] + '"/>' +
        '<circle cx="12" cy="-33" r="13" fill="' + c[0] + '"/><circle cx="-4" cy="-48" r="9" fill="' + c[1] + '" opacity=".9"/>';
    }
    return out + '</g>';
  }

  function bigTree(s, rng) {
    var out = '<g>';
    out += '<path d="M287 212 Q292 160 294 118 L306 118 Q308 160 315 212 Q301 206 287 212 Z" fill="#8a6c58"/>';
    out += '<path d="M300 212 Q306 170 306 118 L298 118 Q300 170 300 212 Z" fill="#6e5546" opacity=".35"/>';
    if (s === 3) {
      var br = [[300, 130, 250, 80], [300, 125, 350, 70], [298, 150, 235, 120], [302, 145, 370, 112], [300, 122, 300, 52], [262, 100, 240, 70], [338, 92, 362, 60]];
      br.forEach(function (b, i) {
        out += '<path d="M' + b[0] + ' ' + b[1] + ' Q' + f((b[0] + b[2]) / 2 + (i % 2 ? 8 : -8)) + ' ' + f((b[1] + b[3]) / 2) + ' ' + b[2] + ' ' + b[3] +
          '" stroke="#8a6c58" stroke-width="' + (i < 5 ? 6 - i * 0.6 : 2.5) + '" fill="none" stroke-linecap="round"/>';
        out += '<path d="M' + f((b[0] + b[2]) / 2) + ' ' + f((b[1] + b[3]) / 2 - 3) + ' l10 -4" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>';
      });
    } else {
      var c = CROWN[s];
      var blobs = [[300, 78, 46, 0], [258, 100, 34, 2], [342, 100, 36, 0], [276, 62, 30, 1], [326, 58, 32, 1], [300, 112, 32, 2], [240, 126, 22, 0], [362, 126, 24, 2], [300, 44, 24, 1]];
      blobs.forEach(function (b) {
        out += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="' + c[b[3]] + '"/>';
      });
      for (var i = 0; i < 14; i++) {
        out += '<circle cx="' + f(250 + rng() * 100) + '" cy="' + f(50 + rng() * 80) + '" r="' + f(2 + rng() * 3) + '" fill="#ffffff" opacity=".45"/>';
      }
    }
    return out + '</g>';
  }

  function lantern(night, rng, defs) {
    defs.push('<radialGradient id="sc-light"><stop offset="0" stop-color="#ffe6a8" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd38a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd38a" stop-opacity="0"/></radialGradient>');
    var out = '<circle cx="300" cy="168" r="' + (night ? 110 : 80) + '" fill="url(#sc-light)"/>';
    out += '<g fill="#b9ada1">' +
      '<rect x="280" y="226" width="40" height="8" rx="2"/><rect x="292" y="196" width="16" height="32"/>' +
      '<rect x="278" y="188" width="44" height="9" rx="2"/>' +
      '<path d="M272 150 L328 150 L318 140 L282 140 Z"/><path d="M262 140 Q300 116 338 140 Z"/><circle cx="300" cy="120" r="5"/></g>';
    out += '<rect x="283" y="150" width="34" height="38" fill="#fff0c8"/>' +
      '<rect x="283" y="150" width="34" height="38" fill="none" stroke="#b9ada1" stroke-width="3"/>' +
      '<line x1="300" y1="150" x2="300" y2="188" stroke="#b9ada1" stroke-width="2"/>' +
      '<circle cx="300" cy="170" r="9" fill="#ffd98f"/>';
    for (var i = 0; i < 6; i++) {
      out += '<circle cx="' + f(200 + rng() * 200) + '" cy="' + f(120 + rng() * 100) + '" r="2" fill="#fff0a8" opacity=".85"/>';
    }
    return out;
  }

  function rock(x, y, k) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + f(k) + ')">' +
      '<ellipse cx="0" cy="6" rx="30" ry="5" fill="#8a8580" opacity=".18"/>' +
      '<path d="M-26 6 Q-28 -10 -12 -18 Q4 -26 18 -14 Q30 -4 26 6 Z" fill="#c8c3bf"/>' +
      '<path d="M-12 -18 Q4 -26 18 -14 Q6 -14 -4 -8 Z" fill="#e9e6e2"/></g>';
  }

  function bigRock() {
    return '<g><ellipse cx="300" cy="236" rx="110" ry="10" fill="#7e7873" opacity=".2"/>' +
      '<path d="M196 236 Q192 196 220 168 Q250 132 300 128 Q352 126 384 162 Q408 196 404 236 Z" fill="#bcb6b1"/>' +
      '<path d="M220 168 Q250 132 300 128 Q290 160 262 178 Q240 186 220 168 Z" fill="#dedad6"/>' +
      '<path d="M300 128 Q352 126 384 162 Q408 196 404 236 L352 236 Q356 190 300 128 Z" fill="#8f8984" opacity=".35"/>' +
      '<path d="M236 200 Q262 192 284 206 M318 182 Q340 176 356 190" stroke="#a29c97" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M200 230 Q230 222 256 232 Q240 238 200 236 Z" fill="#a7c49a" opacity=".8"/></g>';
  }

  function crystals(defs) {
    defs.push('<linearGradient id="sc-cr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#eadff4"/><stop offset="1" stop-color="#cdbfe3"/></linearGradient>');
    var pieces = [[300, 236, 22, 96, 0], [268, 238, 16, 66, -18], [334, 238, 17, 72, 16], [244, 240, 12, 42, -32], [356, 240, 12, 46, 30]];
    var out = '<ellipse cx="300" cy="242" rx="90" ry="8" fill="#9d8fb5" opacity=".2"/>';
    pieces.forEach(function (c) {
      var x = c[0];
      var y = c[1];
      var w = c[2];
      var h = c[3];
      out += '<g transform="rotate(' + c[4] + ' ' + x + ' ' + y + ')">' +
        '<path d="M' + (x - w / 2) + ' ' + y + ' L' + (x - w / 2) + ' ' + (y - h + w) + ' L' + x + ' ' + (y - h) + ' L' + (x + w / 2) + ' ' + (y - h + w) + ' L' + (x + w / 2) + ' ' + y +
        ' Z" fill="url(#sc-cr)" stroke="#ffffff" stroke-width="1.2"/>' +
        '<path d="M' + x + ' ' + (y - h) + ' L' + x + ' ' + y + '" stroke="#ffffff" stroke-width="1" opacity=".8"/>' +
        '<path d="M' + x + ' ' + (y - h) + ' L' + (x + w / 2) + ' ' + (y - h + w) + ' L' + (x + w / 2) + ' ' + y + ' L' + x + ' ' + y + ' Z" fill="#b9a8d6" opacity=".35"/></g>';
    });
    return out;
  }

  function flowers(s, rng, n) {
    var palette = [['#f6b8c8', '#ffffff', '#f9cfd9'], ['#f6a9a7', '#cbb7e6', '#ffffff'], ['#eca0c2', '#d7b1e8', '#ffffff'], ['#d9606c', '#fff6dc', '#e98b94']][s];
    var leaf = s === 3 ? '#4f7a5c' : '#8fbb85';
    var out = '';
    for (var i = 0; i < n; i++) {
      var x = n > 10 ? 20 + (i / n) * 560 + (rng() - 0.5) * 20 : 40 + rng() * 520;
      var y = 228 + rng() * 44;
      var r = 3.2 + rng() * 2.6;
      var col = palette[Math.floor(rng() * 3)];
      out += '<path d="M' + f(x) + ' ' + f(y + 16) + ' Q' + f(x - 2) + ' ' + f(y + 8) + ' ' + f(x) + ' ' + f(y) + '" stroke="' + leaf + '" stroke-width="1.4" fill="none"/>';
      out += '<ellipse cx="' + f(x - 4) + '" cy="' + f(y + 10) + '" rx="4" ry="1.8" fill="' + leaf + '" transform="rotate(-30 ' + f(x - 4) + ' ' + f(y + 10) + ')"/>';
      for (var k = 0; k < 5; k++) {
        var a = (Math.PI * 2 * k) / 5;
        out += '<circle cx="' + f(x + Math.cos(a) * r) + '" cy="' + f(y + Math.sin(a) * r) + '" r="' + f(r * 0.75) + '" fill="' + col + '"/>';
      }
      out += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r * 0.5) + '" fill="#f4d27a"/>';
    }
    return out;
  }

  function sparkle(x, y, r) {
    return '<path d="M' + f(x) + ' ' + f(y - r) + ' Q' + f(x) + ' ' + f(y) + ' ' + f(x + r) + ' ' + f(y) + ' Q' + f(x) + ' ' + f(y) + ' ' + f(x) + ' ' + f(y + r) +
      ' Q' + f(x) + ' ' + f(y) + ' ' + f(x - r) + ' ' + f(y) + ' Q' + f(x) + ' ' + f(y) + ' ' + f(x) + ' ' + f(y - r) + ' Z" fill="#e8cf91"/>';
  }

  window.AimantScene = { draw: draw };
})();
