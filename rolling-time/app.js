const $ = id => document.getElementById(id);
const IDS = ['weight', 'width', 'entry', 'exit', 'speed', 'maxRed', 'handling', 'schedule', 'density'];
const KEY = 'rolling-time';
let speeds = [];

const fmt = (n, d = 1) => n.toLocaleString('fa-IR', { maximumFractionDigits: d });
const dur = min => {
  if (min < 1) return 'کمتر از ۱ دقیقه';
  const m = Math.round(min), h = Math.floor(m / 60), r = m % 60;
  return [h && fmt(h) + ' ساعت', r && fmt(r) + ' دقیقه'].filter(Boolean).join(' و ');
};

function run() {
  const { calculate, num, list } = Rolling;
  const o = { doubling: $('doubling').checked, speeds, schedule: list($('schedule').value) };
  IDS.filter(k => k !== 'schedule').forEach(k => o[k] = num($(k).value));
  try {
    const r = calculate(o);
    $('error').hidden = true;
    $('result').hidden = false;
    $('total').textContent = dur(r.total);
    $('summary').textContent = `${fmt(r.passes.length)} پاس، نورد ${dur(r.run)}، جابه‌جایی ${r.handling ? dur(r.handling) : '۰'}، ${fmt(r.tph, 2)} تن بر ساعت`;
    $('passes').innerHTML = r.passes.map((p, i) => `
      <div class="pass">
        <header><span>پاس ${fmt(i + 1)}${p.layers === 2 ? ' (دولا)' : ''}</span><span>${dur(p.run)}</span></header>
        <div class="row"><bdi dir="ltr">${fmt(p.from, 4)} → ${fmt(p.to, 4)} mm</bdi><span>کاهش ${fmt(p.red)}٪</span></div>
        <div class="row"><span>طول ${fmt(p.length, 0)} متر</span>
          <label>سرعت<input type="text" inputmode="decimal" data-pass="${i}" value="${p.speed}"></label></div>
      </div>`).join('');
  } catch (e) {
    $('result').hidden = true;
    $('error').textContent = e.message;
    $('error').hidden = false;
  }
  save();
}

function save() {
  const s = { doubling: $('doubling').checked, speeds };
  IDS.forEach(k => s[k] = $(k).value);
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
}

try {
  const s = JSON.parse(localStorage.getItem(KEY));
  if (s) {
    IDS.forEach(k => $(k).value = s[k] ?? $(k).value);
    $('doubling').checked = !!s.doubling;
    speeds = (s.speeds || []).map(v => v || undefined);
  }
} catch {}

$('form').addEventListener('submit', e => { e.preventDefault(); run(); });
// تغییر ورودی‌ها: نتیجه قبلی دیگر معتبر نیست
$('form').addEventListener('input', e => {
  $('result').hidden = true;
  if (['entry', 'exit', 'maxRed', 'schedule', 'speed'].includes(e.target.id)) speeds = [];
});
$('passes').addEventListener('change', e => {
  const i = e.target.dataset.pass;
  if (i === undefined) return;
  speeds[i] = Rolling.num(e.target.value) || undefined;
  run();
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
