/* =========================================================
   salon de aimant — 四柱推命の計算エンジン
   ・節入り：定気法（太陽の黄経）で、生まれた瞬間に判定
   ・時刻：出生地の経度差＋均時差で補正した「真太陽時」
   ・日の区切り：23時から翌日（早子時）
   ・蔵干（余気・中気・本気）／通変星／十二運／空亡
   ・五行の数：天干＋地支の本気
   ・日干の強さ・喜用五行：扶抑法による簡易判定
   ・大運（節入りまでの日数÷3で起運）と流年
   ========================================================= */
(function () {
  'use strict';

  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var ELEMENTS = ['木', '火', '土', '金', '水'];
  var BRANCH_ELEMENT = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];   // 地支の本気の五行

  // 蔵干 [余気, 中気, 本気]（-1 はなし）
  var HIDDEN = [
    [8, -1, 9],  // 子：壬・癸
    [9, 7, 5],   // 丑：癸・辛・己
    [4, 2, 0],   // 寅：戊・丙・甲
    [0, -1, 1],  // 卯：甲・乙
    [1, 9, 4],   // 辰：乙・癸・戊
    [4, 6, 2],   // 巳：戊・庚・丙
    [2, 5, 3],   // 午：丙・己・丁
    [3, 1, 5],   // 未：丁・乙・己
    [4, 8, 6],   // 申：戊・壬・庚
    [6, -1, 7],  // 酉：庚・辛
    [7, 3, 4],   // 戌：辛・丁・戊
    [4, 0, 8]    // 亥：戊・甲・壬
  ];

  var STARS = ['比肩', '劫財', '食神', '傷官', '偏財', '正財', '偏官', '正官', '偏印', '印綬'];
  var TWELVE = ['長生', '沐浴', '冠帯', '建禄', '帝旺', '衰', '病', '死', '墓', '絶', '胎', '養'];
  var CHOSEI = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];   // 各日干の「長生」の地支

  /* 出生地（都道府県庁所在地の経度） */
  var PLACES = [
    ['北海道・東北', [['北海道', 141.35], ['青森県', 140.74], ['岩手県', 141.15], ['宮城県', 140.87], ['秋田県', 140.10], ['山形県', 140.36], ['福島県', 140.47]]],
    ['関東', [['茨城県', 140.45], ['栃木県', 139.88], ['群馬県', 139.06], ['埼玉県', 139.65], ['千葉県', 140.12], ['東京都', 139.69], ['神奈川県', 139.64]]],
    ['中部', [['新潟県', 139.02], ['富山県', 137.21], ['石川県', 136.63], ['福井県', 136.22], ['山梨県', 138.57], ['長野県', 138.18], ['岐阜県', 136.72], ['静岡県', 138.38], ['愛知県', 136.91]]],
    ['近畿', [['三重県', 136.51], ['滋賀県', 135.87], ['京都府', 135.76], ['大阪府', 135.52], ['兵庫県', 135.18], ['奈良県', 135.83], ['和歌山県', 135.17]]],
    ['中国・四国', [['鳥取県', 134.24], ['島根県', 133.05], ['岡山県', 133.93], ['広島県', 132.46], ['山口県', 131.47], ['徳島県', 134.56], ['香川県', 134.04], ['愛媛県', 132.77], ['高知県', 133.53]]],
    ['九州・沖縄', [['福岡県', 130.42], ['佐賀県', 130.30], ['長崎県', 129.87], ['熊本県', 130.74], ['大分県', 131.61], ['宮崎県', 131.42], ['鹿児島県', 130.56], ['沖縄県', 127.68]]]
  ];
  var PLACE_LON = {};
  PLACES.forEach(function (g) { g[1].forEach(function (p) { PLACE_LON[p[0]] = p[1]; }); });

  /* 日本のサマータイム（1948〜1951年）：この期間の時刻は1時間戻す */
  var JP_DST = [[1948, 5, 2, 9, 11], [1949, 4, 3, 9, 10], [1950, 5, 7, 9, 9], [1951, 5, 6, 9, 8]];
  function isJapanDst(y, m, d) {
    for (var i = 0; i < JP_DST.length; i++) {
      var r = JP_DST[i];
      if (r[0] !== y) continue;
      var v = m * 100 + d;
      return v >= r[1] * 100 + r[2] && v <= r[3] * 100 + r[4];
    }
    return false;
  }

  function mod(a, n) { return ((a % n) + n) % n; }
  function stemElement(s) { return Math.floor(s / 2); }
  function sexagenary(stem, branch) { return mod(6 * stem - 5 * branch, 60); }
  function pillarFrom60(i) { i = mod(i, 60); return { stem: i % 10, branch: i % 12 }; }

  /* ---------------- 天文計算 ---------------- */
  var RAD = Math.PI / 180;

  function julianDay(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  function sunParams(jd) {
    var T = (jd - 2451545.0) / 36525;
    var L0 = mod(280.46646 + 36000.76983 * T + 0.0003032 * T * T, 360);
    var M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M * RAD) +
      (0.019993 - 0.000101 * T) * Math.sin(2 * M * RAD) + 0.000289 * Math.sin(3 * M * RAD);
    var omega = 125.04 - 1934.136 * T;
    var lon = mod(L0 + C - 0.00569 - 0.00478 * Math.sin(omega * RAD), 360);
    return { T: T, L0: L0, M: M, lon: lon };
  }

  function solarLongitude(jd) { return sunParams(jd).lon; }

  // 均時差（分）。Meeus 28.3
  function equationOfTime(jd) {
    var s = sunParams(jd);
    var e = 0.016708634 - 0.000042037 * s.T;
    var eps = 23.439291 - 0.0130042 * s.T;
    var y = Math.pow(Math.tan(eps / 2 * RAD), 2);
    var L = s.L0 * RAD;
    var M = s.M * RAD;
    var E = y * Math.sin(2 * L) - 2 * e * Math.sin(M) + 4 * e * y * Math.sin(M) * Math.cos(2 * L) -
      0.5 * y * y * Math.sin(4 * L) - 1.25 * e * e * Math.sin(2 * M);
    return E / RAD * 4;
  }

  // 黄経 → 月支のインデックス（寅月=0 … 丑月=11）。節は黄経15度＋30度ごと
  function monthIndexFromLongitude(lon) { return Math.floor(mod(lon - 315, 360) / 30); }

  // jd の次（dir=1）または前（dir=-1）の節入りの瞬間
  function findSetsu(jd, dir) {
    var lon = solarLongitude(jd);
    var target = dir > 0 ? 15 + 30 * Math.ceil((lon - 15) / 30 + 1e-9) : 15 + 30 * Math.floor((lon - 15) / 30 - 1e-9);
    target = mod(target, 360);
    var t = jd + dir * mod(dir * (target - lon), 360) / 0.9856;
    for (var i = 0; i < 6; i++) {
      var diff = mod(target - solarLongitude(t) + 180, 360) - 180;
      t += diff / 0.9856;
    }
    return t;
  }

  var JST = 9 / 24;

  /* ---------------- 命式 ---------------- */
  function twelveStage(stem, branch) {
    var start = CHOSEI[stem];
    return stem % 2 === 0 ? mod(branch - start, 12) : mod(start - branch, 12);
  }

  function star(dayStem, other) {
    var rel = mod(stemElement(other) - stemElement(dayStem), 5);   // 0同じ 1生む 2剋す 3剋される 4生まれる
    var samePolarity = dayStem % 2 === other % 2;
    return rel * 2 + (samePolarity ? 0 : 1);
  }

  /**
   * input: { year, month, day, hour, minute, place, gender }
   * hour が null なら時刻不明（三柱）。gender は '女性' / '男性' / ''（大運の順逆に使用）
   */
  function calculate(input, now) {
    var y = input.year;
    var m = input.month;
    var d = input.day;
    var hasTime = input.hour !== null && input.hour !== undefined && !isNaN(input.hour);
    var lon = input.place && PLACE_LON[input.place] ? PLACE_LON[input.place] : null;

    var jd0 = julianDay(y, m, d);
    var dst = hasTime && isJapanDst(y, m, d);
    var clock = hasTime ? input.hour + (input.minute || 0) / 60 - (dst ? 1 : 0) : 12;
    var jdUt = jd0 + clock / 24 - JST;

    // 年柱・月柱（生まれた瞬間の太陽の位置）
    var mIdx = monthIndexFromLongitude(solarLongitude(jdUt));
    var pillarYear = y;
    if (m <= 2 && mIdx >= 10) pillarYear -= 1;
    var yearP = { stem: mod(pillarYear - 4, 10), branch: mod(pillarYear - 4, 12) };
    var monthP = { stem: (yearP.stem * 2 + 2 + mIdx) % 10, branch: (mIdx + 2) % 12 };

    // 節入りの境目の注意（時刻ありは前後15分、時刻なしは節入り日）
    var boundary = false;
    if (hasTime) {
      boundary = monthIndexFromLongitude(solarLongitude(jdUt - 15 / 1440)) !== monthIndexFromLongitude(solarLongitude(jdUt + 15 / 1440));
    } else {
      boundary = monthIndexFromLongitude(solarLongitude(jd0 - JST)) !== monthIndexFromLongitude(solarLongitude(jd0 + 1 - JST));
    }

    // 真太陽時（経度差＋均時差）
    var lonMin = hasTime && lon !== null ? (lon - 135) * 4 : 0;
    var eotMin = hasTime && lon !== null ? equationOfTime(jdUt) : 0;
    var localJd = jd0 + (clock + (lonMin + eotMin) / 60) / 24;
    var jdn = Math.floor(localJd + 0.5);
    var localHour = Math.round(((localJd + 0.5) - jdn) * 24 * 1e6) / 1e6;   // 13:00ちょうどが12:59:59.99…にならないよう丸める
    if (localHour >= 24) { localHour -= 24; jdn += 1; }

    // 日柱（23時から翌日＝早子時）
    var dayIdx = mod(jdn + 49, 60);
    if (hasTime && localHour >= 23) dayIdx = mod(dayIdx + 1, 60);
    var dayP = pillarFrom60(dayIdx);

    var hourP = null;
    if (hasTime) {
      var hb = Math.floor((localHour + 1) / 2) % 12;
      hourP = { stem: (dayP.stem * 2 + hb) % 10, branch: hb };
    }

    var ds = dayP.stem;
    var dm = stemElement(ds);
    var pillars = { year: yearP, month: monthP, day: dayP, hour: hourP };
    var keys = ['hour', 'day', 'month', 'year'];

    // 各柱の詳細（蔵干・通変星・十二運）
    var detail = {};
    keys.forEach(function (k) {
      var p = pillars[k];
      if (!p) { detail[k] = null; return; }
      var h = HIDDEN[p.branch];
      detail[k] = {
        stem: p.stem,
        branch: p.branch,
        stemStar: k === 'day' ? null : star(ds, p.stem),
        hidden: h.filter(function (x) { return x >= 0; }),
        branchStar: star(ds, h[2]),
        stage: twelveStage(ds, p.branch)
      };
    });

    // 五行の数（天干＋地支の本気）
    var count = [0, 0, 0, 0, 0];
    keys.forEach(function (k) {
      var p = pillars[k];
      if (!p) return;
      count[stemElement(p.stem)] += 1;
      count[BRANCH_ELEMENT[p.branch]] += 1;
    });
    // 蔵干の中にだけある五行
    var hiddenEl = [false, false, false, false, false];
    keys.forEach(function (k) {
      var p = pillars[k];
      if (p) HIDDEN[p.branch].forEach(function (h) { if (h >= 0) hiddenEl[stemElement(h)] = true; });
    });

    // 日干の強さ（扶抑法の簡易判定）：日干を助ける力の割合
    var res = (dm + 4) % 5;
    var supports = function (e) { return e === dm || e === res; };
    var tot = 0;
    var sup = 0;
    keys.forEach(function (k) {
      var p = pillars[k];
      if (!p) return;
      if (k !== 'day') {
        var ws = k === 'month' ? 1.5 : 1;
        tot += ws;
        if (supports(stemElement(p.stem))) sup += ws;
      }
      var h = HIDDEN[p.branch];
      var weights = h[1] < 0 ? [1, 0, 1] : [0.2, 0.1, 1];
      var mul = k === 'month' ? 2 : 1;
      h.forEach(function (x, i) {
        if (x < 0) return;
        var w = weights[i] * mul;
        tot += w;
        if (supports(stemElement(x))) sup += w;
      });
    });
    var supportPct = Math.floor((sup / tot) * 100);

    function more(a, b) { return count[a] > count[b]; }
    var level = supportPct >= 55 ? 3 : supportPct >= 45 ? 2 : supportPct >= 35 ? 1 : 0;   // 3身強 2やや身強 1やや身弱 0身弱
    var tokurei = supports(BRANCH_ELEMENT[monthP.branch]);

    // 喜用五行・忌む五行
    var out = (dm + 1) % 5;      // 食傷
    var wealth = (dm + 2) % 5;   // 財
    var officer = (dm + 3) % 5;  // 官
    var kiyou;
    var imu;
    if (level >= 2) {
      var second = more(wealth, officer) ? officer : wealth;
      kiyou = [second, out];
      imu = level === 3 && more(dm, res) ? dm : res;
    } else {
      kiyou = [res, dm];
      var cands = [officer, wealth, out];
      imu = cands[0];
      cands.forEach(function (e) { if (more(e, imu)) imu = e; });
    }

    // 命式でいちばん目立つ通変星（天干＋地支の本気。同数なら星の順）
    var starCount = new Array(10).fill(0);
    var starPlaces = new Array(10).fill(null).map(function () { return []; });
    var placeName = { hour: '時', day: '日', month: '月', year: '年' };
    keys.forEach(function (k) {
      var dt = detail[k];
      if (!dt) return;
      if (dt.stemStar !== null) { starCount[dt.stemStar]++; starPlaces[dt.stemStar].push(placeName[k] + '干'); }
      starCount[dt.branchStar] += k === 'month' ? 1.5 : 1;
      starPlaces[dt.branchStar].push(placeName[k] + '支');
    });
    var order = starCount.map(function (c, i) { return i; }).sort(function (a, b) { return starCount[b] - starCount[a] || a - b; });
    var mainStar = order[0];
    var subStar = starCount[order[1]] > 0 ? order[1] : null;

    // 空亡（日柱の旬で欠ける2支）
    var xun = dayIdx - (dayIdx % 10);
    var kuubou = [mod(xun + 10, 12), mod(xun + 11, 12)];

    // 大運
    var daiun = null;
    if (input.gender === '女性' || input.gender === '男性') {
      var yangYear = yearP.stem % 2 === 0;
      var forward = (yangYear && input.gender === '男性') || (!yangYear && input.gender === '女性');
      var setsu = findSetsu(jdUt, forward ? 1 : -1);
      var startAge = Math.round(Math.abs(setsu - jdUt) / 3 * 10) / 10;   // 3日＝1年
      var today = now || new Date();
      var ageNow = (julianDay(today.getFullYear(), today.getMonth() + 1, today.getDate()) - (jdUt + JST)) / 365.2425;
      var mi60 = sexagenary(monthP.stem, monthP.branch);
      var list = [];
      for (var i = 1; i <= 9; i++) {
        var pp = pillarFrom60(mi60 + (forward ? i : -i));
        list.push({
          from: Math.round((startAge + (i - 1) * 10) * 10) / 10,
          to: Math.round((startAge + i * 10) * 10) / 10,
          stem: pp.stem, branch: pp.branch,
          star: star(ds, pp.stem), stage: twelveStage(ds, pp.branch)
        });
      }
      var cur = ageNow < startAge ? -1 : Math.min(Math.floor((ageNow - startAge) / 10), list.length - 1);
      daiun = { forward: forward, startAge: startAge, ageNow: ageNow, list: list, current: cur };
    }

    // 流年（立春で切り替え）。基準日から3年分
    var ref = now || new Date();
    var refJdUt = julianDay(ref.getFullYear(), ref.getMonth() + 1, ref.getDate()) + 0.5 - JST;
    var refYear = ref.getFullYear();
    if (ref.getMonth() + 1 <= 2 && monthIndexFromLongitude(solarLongitude(refJdUt)) >= 10) refYear -= 1;
    var ryuunen = [0, 1, 2].map(function (k) {
      var yy = refYear + k;
      var st = mod(yy - 4, 10);
      return { year: yy, stem: st, branch: mod(yy - 4, 12), star: star(ds, st) };
    });

    return {
      pillars: pillars,
      detail: detail,
      dayStem: ds,
      dayElement: dm,
      count: count,
      hiddenEl: hiddenEl,
      supportPct: supportPct,
      level: level,
      tokurei: tokurei,
      kiyou: kiyou,
      imu: imu,
      mainStar: mainStar,
      subStar: subStar,
      starPlaces: starPlaces,
      kuubou: kuubou,
      daiun: daiun,
      ryuunen: ryuunen,
      hasTime: hasTime,
      boundary: boundary,
      dst: dst,
      longitude: lon,
      lonMin: lonMin,
      eotMin: eotMin,
      localHour: hasTime ? localHour : null
    };
  }

  window.AimantCalc = {
    STEMS: STEMS,
    BRANCHES: BRANCHES,
    ELEMENTS: ELEMENTS,
    STARS: STARS,
    TWELVE: TWELVE,
    PLACES: PLACES,
    calculate: calculate,
    equationOfTime: equationOfTime,
    findSetsu: findSetsu,
    julianDay: julianDay,
    star: star,
    twelveStage: twelveStage
  };
})();
