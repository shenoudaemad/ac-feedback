/* ac-feedback page: state, controls, the fixed-point chart and the wind curve. */
(function () {
  'use strict';

  var M = window.AF;
  var $ = function (id) { return document.getElementById(id); };

  var lang = 'ar';
  var state = { tbase: 38, wind: 0.5, height: 18, pen: 60 };

  var I18N = {
    ar: {
      title: 'الشارع اللي بيسخّن نفسه',
      lede: 'كل مكيف بيطلّع الحرارة من الشقة ويرميها في الشارع. الشارع بيسخن، فالمكيفات تشتغل أكتر، فترمي حرارة أكتر. الأداة بتحسب الحلقة دي لحد ما تستقر، وبتقولك الشارع بيسخن قد إيه وكام كهرباء بتدفعها زيادة عشان تغلب نفسها.',
      rise: 'الشارع أسخن من الهوا اللي فوقه بـ',
      deg: 'درجة',
      extra: 'كهرباء المكيفات الزيادة بسبب الحلقة',
      share: 'من فاتورة الشارع',
      fixed: 'وين بتستقر الحلقة',
      fixedAxis: 'حرارة الشارع',
      fixedY: 'الحرارة اللي الحلقة هتطلعها',
      windAxis: 'سرعة الهوا (م/ث)',
      fixedcap: 'الأفقي: حرارة الشارع. الرأسي: الحرارة اللي الحلقة هتطلعها لو الشارع كان بالحرارة دي. النقطتين بيقابلوا بعض عند الاستقرار.',
      wind: 'سرعة الهوا',
      windPanel: 'الهوا هو اللي بيحلّها',
      windcap: 'نفس الشارع بنفس الشقق، والفارق بس سرعة الهوا. الشارع الساكن هو اللي بيغلي.',
      inputs: 'الشارع',
      table: 'الأرقام',
      limits: 'الحدود الصادقة',
      limitsList: [
        'مكيف واحد في كل شقة بنفس الكفاءة، ومفيش مراوح ولا تبريد مركزي ولا نوافذ مفتوحة.',
        'الشارع بيتحسب صندوق واحد: الهوا بيتغيّر بمعدل ١٠٪ من سرعة الرياح اللي فوق السطوح (معامل احتواء تقريبي).',
        'الحمل الحراري بسيط: UA ثابت لكل شقة + حمل داخلي ثابت. مفيش شمس على الحوائط ولا رطوبة ولا تبخير.',
        'الكفاءة (COP) بتقل ٢٫٥٪ لكل درجة فوق ٣٥، ومش بتنزل تحت ١٫٤ — ده تقريب معقول، مش منحنى شركة.',
        'مفيش أثر لارتفاع الحرارة على الشبكة ولا على الطلب في الأحياء المجاورة، ولا عربيات ولا مصانع.',
        'الهدف إنك تشوف حجم الحلقة وتأثيرها، مش تنبؤ بحرارة شارع معيّن يوم معيّن.'
      ],
      foot: 'مشروع مفتوح المصدر · الكود على GitHub · رخصة MIT',
      lang: 'English',
      tbase: 'حرارة الهوا برة الشارع',
      wind: 'سرعة الهوا',
      height: 'ارتفاع العمار',
      pen: 'نسبة الشقق المكيفة',
      degC: '°م',
      ms: 'م/ث',
      m: 'م',
      pct: '٪',
      rows: {
        tair: 'حرارة الشارع بعد الحلقة',
        rise: 'الزيادة فوق حرارة الهوا',
        flats: 'عدد الشقق المكيفة لكل متر',
        cooling: 'تبريد مطلوب لكل متر',
        electric: 'كهرباء لكل متر',
        nofb: 'نفس الشقق لو الشارع ما سخنش',
        extra: 'الزيادة بسبب الحلقة',
        cop: 'كفاءة المكيف عند الحرارة دي',
        kw: 'ك.وات',
        wattm: 'وات/م'
      },
      say: function (s) {
        return 'المكيفات بترفع حرارة الشارع <b><bdi dir="ltr">' + s.rise.toFixed(1) + '</bdi></b> درجة، وبتسحب <b><bdi dir="ltr">' + Math.round(s.extra) + '</bdi></b> وات لكل متر زيادة عشان تغلب نفسها — يعني <b><bdi dir="ltr">' + Math.round(s.extraShare * 100) + '%</bdi></b> من فاتورة المكيفات في الشارع ده معمولة عشان الحلقة اللي هي نفسها بتعملها.';
      }
    },
    en: {
      title: 'the street that heats itself',
      lede: 'Every air conditioner takes heat out of a flat and dumps it into the street. The street gets hotter, so the units work harder, so they dump more heat. This solves that loop and tells you how hot the street gets and how much extra power it burns to beat itself.',
      rise: 'the street runs hotter than the air above it by',
      deg: 'degrees',
      extra: 'extra air-conditioning power caused by the loop',
      share: 'of the street bill',
      fixed: 'where the loop settles',
      fixedAxis: 'street temperature',
      fixedY: 'temperature the loop would produce',
      windAxis: 'wind speed (m/s)',
      fixedcap: 'Across: the street temperature. Up: the temperature the loop would produce if the street were already at that temperature. The two meet at the equilibrium.',
      wind: 'wind speed',
      windPanel: 'wind is what breaks it',
      windcap: 'The same street with the same flats, only the wind changes. A calm street is the expensive one.',
      inputs: 'the street',
      table: 'the numbers',
      limits: 'Honest limits',
      limitsList: [
        'One unit per flat, all the same, with no fans, no central cooling and no open windows.',
        'The street is one box: its air turns over at 10% of the wind above the roofs, a rough sheltering factor.',
        'A simple cooling load: fixed UA per flat plus fixed internal gains. No sun on the walls, no humidity, no evaporation.',
        'Efficiency falls 2.5% per degree above 35 C and never below 1.4, which is a fair approximation, not a manufacturer curve.',
        'No effect on the grid, no neighbouring blocks, no traffic and no industry.',
        'The point is the size of the loop, not a forecast for one street on one day.'
      ],
      foot: 'Open source · code on GitHub · MIT licence',
      lang: 'العربية',
      tbase: 'outside air temperature',
      wind: 'wind speed',
      height: 'building height',
      pen: 'share of flats with air conditioning',
      degC: 'C',
      ms: 'm/s',
      m: 'm',
      pct: '%',
      rows: {
        tair: 'street temperature after the loop',
        rise: 'above the outside air',
        flats: 'air-conditioned flats per metre',
        cooling: 'cooling needed per metre',
        electric: 'electricity per metre',
        nofb: 'same flats if the street stayed cool',
        extra: 'the loop adds',
        cop: 'unit efficiency at that temperature',
        kw: 'kW',
        wattm: 'W/m'
      },
      say: function (s) {
        return 'The units push the street <b><bdi dir="ltr">' + s.rise.toFixed(1) + '</bdi></b> degrees hotter and draw <b><bdi dir="ltr">' + Math.round(s.extra) + '</bdi></b> W per metre more to beat themselves, so <b><bdi dir="ltr">' + Math.round(s.extraShare * 100) + '%</bdi></b> of the street\u2019s air-conditioning bill exists only because of the loop.';
      }
    }
  };

  var CONTROLS = [
    { k: 'tbase', min: 30, max: 45, step: 1, unit: 'degC' },
    { k: 'wind', min: 0.2, max: 6, step: 0.1, unit: 'ms' },
    { k: 'height', min: 6, max: 36, step: 1, unit: 'm' },
    { k: 'pen', min: 0, max: 100, step: 5, unit: 'pct' }
  ];

  var PRESETS = [
    { ar: 'شارع ساكن', en: 'calm street', p: { tbase: 38, wind: 0.5, height: 18, pen: 60 } },
    { ar: 'شارع مفتوح', en: 'open street', p: { tbase: 38, wind: 4, height: 18, pen: 60 } },
    { ar: 'موجة حر', en: 'heatwave', p: { tbase: 44, wind: 1, height: 18, pen: 60 } },
    { ar: 'كل الشقق مكيفة', en: 'every flat cooled', p: { tbase: 38, wind: 1, height: 18, pen: 100 } },
    { ar: 'نص الشقق', en: 'half the flats', p: { tbase: 38, wind: 1, height: 18, pen: 50 } }
  ];

  function summaryOf(st) {
    return M.summary(st.tbase, st.wind, st.height, st.pen / 100);
  }

  function setup(cv, hCss) {
    var dpr = window.devicePixelRatio || 1;
    var w = cv.clientWidth || 520;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(hCss * dpr);
    cv.style.height = hCss + 'px';
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, hCss);
    return { ctx: ctx, w: w, h: hCss };
  }

  function drawFixed(s) {
    var box = setup($('fixed'), 290);
    var ctx = box.ctx, W = box.w, H = box.h;
    var padL = 46, padR = 16, padT = 16, padB = 34;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var t0 = state.tbase, t1 = state.tbase + Math.max(3, s.rise * 2.2 + 1);
    var px = function (t) { return padL + (t - t0) / (t1 - t0) * plotW; };
    var py = function (t) { return padT + plotH - (t - t0) / (t1 - t0) * plotH; };

    ctx.fillStyle = '#0f1620';
    ctx.fillRect(padL, padT, plotW, plotH);

    ctx.strokeStyle = '#1e2836';
    ctx.fillStyle = '#8fa1b6';
    ctx.font = '10px system-ui, sans-serif';
    for (var i = 0; i <= 4; i++) {
      var tv = t0 + (t1 - t0) * i / 4;
      ctx.beginPath(); ctx.moveTo(padL, py(tv)); ctx.lineTo(W - padR, py(tv)); ctx.stroke();
      ctx.textAlign = 'end';
      ctx.fillText(tv.toFixed(1), padL - 6, py(tv) + 3);
    }

    // the identity: a street at this temperature
    ctx.strokeStyle = '#4a5b6e';
    ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.moveTo(px(t0), py(t0)); ctx.lineTo(px(t1), py(t1)); ctx.stroke();
    ctx.setLineDash([]);

    // the loop: what temperature the dumped heat would produce
    ctx.beginPath();
    for (var k = 0; k <= 60; k++) {
      var t = t0 + (t1 - t0) * k / 60;
      var q = M.rejected(t, state.height, state.pen / 100);
      var out = t0 + M.riseFromHeat(q, state.wind, state.height);
      if (k === 0) ctx.moveTo(px(t), py(out)); else ctx.lineTo(px(t), py(out));
    }
    ctx.strokeStyle = '#f6a04d';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(px(s.tAir), py(s.tAir), 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f6a04d';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#e9eef6';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'start';
    ctx.fillText(s.tAir.toFixed(1) + ' ' + I18N[lang].degC,
      Math.min(px(s.tAir) + 9, W - padR - 54), Math.max(py(s.tAir) - 8, 12));

    ctx.fillStyle = '#8fa1b6';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(I18N[lang].fixedAxis, padL + plotW / 2, H - 8);

  }

  function drawWind(s) {
    var box = setup($('wind'), 290);
    var ctx = box.ctx, W = box.w, H = box.h;
    var padL = 44, padR = 16, padT = 16, padB = 34;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var wmin = 0.5, wmax = 6.0, pts = [];
    for (var k = 0; k <= 40; k++) {
      var w = wmin + (wmax - wmin) * k / 40;
      pts.push([w, M.summary(state.tbase, w, state.height, state.pen / 100).rise]);
    }
    var ymax = Math.max(1, Math.max.apply(null, pts.map(function (p) { return p[1]; })) * 1.08);
    var px = function (w) { return padL + (w - wmin) / (wmax - wmin) * plotW; };
    var py = function (r) { return padT + plotH - (r / ymax) * plotH; };

    ctx.fillStyle = '#0f1620';
    ctx.fillRect(padL, padT, plotW, plotH);

    ctx.strokeStyle = '#1e2836';
    ctx.fillStyle = '#8fa1b6';
    ctx.font = '10px system-ui, sans-serif';
    for (var i = 0; i <= 4; i++) {
      var rv = ymax * i / 4;
      ctx.beginPath(); ctx.moveTo(padL, py(rv)); ctx.lineTo(W - padR, py(rv)); ctx.stroke();
      ctx.textAlign = 'end';
      ctx.fillText(rv.toFixed(1), padL - 6, py(rv) + 3);
    }

    ctx.beginPath();
    pts.forEach(function (p, k) {
      if (k === 0) ctx.moveTo(px(p[0]), py(p[1])); else ctx.lineTo(px(p[0]), py(p[1]));
    });
    ctx.strokeStyle = '#5fb0f0';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(px(state.wind), py(s.rise), 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5fb0f0';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#8fa1b6';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(I18N[lang].windAxis, padL + plotW / 2, H - 8);
  }

  function buildPresets() {
    var host = $('presets');
    host.innerHTML = '';
    PRESETS.forEach(function (pr, idx) {
      var b = document.createElement('button');
      b.textContent = pr[lang];
      b.setAttribute('data-idx', idx);
      b.addEventListener('click', function () {
        Object.keys(pr.p).forEach(function (k) { state[k] = pr.p[k]; });
        syncInputs();
        markPreset(idx);
        render();
      });
      host.appendChild(b);
    });
    markPreset(0);
  }

  function markPreset(idx) {
    Array.prototype.forEach.call($('presets').children, function (b) {
      b.classList.toggle('on', String(idx) !== 'null' && b.getAttribute('data-idx') === String(idx));
    });
  }

  function buildControls() {
    var host = $('controls');
    host.innerHTML = '';
    CONTROLS.forEach(function (c) {
      var wrap = document.createElement('div');
      wrap.className = 'ctl';
      var id = 'c-' + c.k;
      wrap.innerHTML = '<label for="' + id + '"><span id="l-' + c.k + '"></span><b id="v-' + c.k + '"></b></label>' +
        '<input type="range" id="' + id + '" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '">';
      host.appendChild(wrap);
      var input = wrap.querySelector('input');
      input.value = state[c.k];
      input.addEventListener('input', function () {
        state[c.k] = parseFloat(input.value);
        markPreset(null);
        render();
      });
    });
  }

  function syncInputs() {
    CONTROLS.forEach(function (c) {
      var el = $('c-' + c.k);
      if (el && String(el.value) !== String(state[c.k])) el.value = state[c.k];
    });
  }

  function showValues() {
    var T = I18N[lang];
    $('l-tbase').textContent = T.tbase;
    $('v-tbase').textContent = state.tbase + ' ' + T.degC;
    $('l-wind').textContent = T.wind;
    $('v-wind').textContent = state.wind.toFixed(1) + ' ' + T.ms;
    $('l-height').textContent = T.height;
    $('v-height').textContent = state.height + ' ' + T.m;
    $('l-pen').textContent = T.pen;
    $('v-pen').textContent = state.pen + T.pct;
  }

  function render() {
    var T = I18N[lang];
    var s = summaryOf(state);

    $('v-rise').textContent = '+' + s.rise.toFixed(1);
    $('v-extra').textContent = Math.round(s.extraShare * 100) + '%';
    $('verdict').innerHTML = T.say(s);

    showValues();
    drawFixed(s);
    drawWind(s);

    var rows = [
      [T.rows.tair, s.tAir.toFixed(1) + ' ' + T.degC],
      [T.rows.rise, '+' + s.rise.toFixed(2) + ' ' + T.degC],
      [T.rows.flats, s.flats.toFixed(2)],
      [T.rows.cooling, Math.round(s.cooling) + ' ' + T.rows.wattm],
      [T.rows.electric, Math.round(s.electric) + ' ' + T.rows.wattm],
      [T.rows.nofb, Math.round(s.electricNoFeedback) + ' ' + T.rows.wattm],
      [T.rows.extra, Math.round(s.extra) + ' ' + T.rows.wattm],
      [T.rows.cop, s.cop.toFixed(2)]
    ];
    var tb = $('tbody');
    tb.innerHTML = '';
    rows.forEach(function (r) {
      var tr = document.createElement('tr');
      var td1 = document.createElement('td');
      td1.textContent = r[0];
      var td2 = document.createElement('td');
      td2.className = 'n';
      td2.textContent = r[1];
      tr.appendChild(td1); tr.appendChild(td2);
      tb.appendChild(tr);
    });
  }

  function applyLang() {
    var T = I18N[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('lang').textContent = T.lang;
    $('t-title').textContent = T.title;
    $('t-lede').textContent = T.lede;
    $('t-rise').textContent = T.rise;
    $('t-deg').textContent = T.deg;
    $('t-extra').textContent = T.extra;
    $('t-share').textContent = T.share;
    $('t-fixed').textContent = T.fixed;
    $('t-fixedcap').textContent = T.fixedcap;
    $('t-wind').textContent = T.windPanel;
    $('t-windcap').textContent = T.windcap;
    $('t-inputs').textContent = T.inputs;
    $('t-table').textContent = T.table;
    $('t-limits').textContent = T.limits;
    var ul = $('limits-list');
    ul.innerHTML = '';
    T.limitsList.forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      ul.appendChild(li);
    });
    $('t-foot').innerHTML = T.foot.replace('GitHub', '<a href="https://github.com/shenoudaemad/ac-feedback">GitHub</a>');
    buildPresets();
    buildControls();
    render();
  }

  $('lang').addEventListener('click', function () {
    lang = lang === 'ar' ? 'en' : 'ar';
    applyLang();
  });

  var q = (location.search.match(/[?&]lang=(ar|en)/) || [])[1];
  if (q) lang = q;

  applyLang();
})();
