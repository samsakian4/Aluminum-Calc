// زمان نورد: طول = وزن ÷ (چگالی × ضخامت خروجی × عرض) ، زمان = طول ÷ سرعت خروجی
(function (root) {
  const toLatin = s => String(s)
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/٫/g, '.').replace(/[٬\s]/g, '');
  const num = s => { const t = toLatin(s); return t === '' ? NaN : Number(t); };
  const list = s => toLatin(String(s).replace(/[،,;\-–>→]+|\s+/g, '|')).split('|').filter(Boolean).map(Number);

  function autoSchedule(entry, exit, maxRed) {
    const n = Math.max(1, Math.ceil(Math.log(exit / entry) / Math.log(1 - maxRed / 100) - 1e-9));
    return Array.from({ length: n }, (_, i) => i === n - 1 ? exit : entry * Math.pow(exit / entry, (i + 1) / n));
  }

  // weight kg, width mm, entry/exit mm, speed m/min, density g/cm3, handling min
  function calculate(o) {
    const need = { weight: 'وزن', width: 'عرض', entry: 'ضخامت ورودی', exit: 'ضخامت خروجی', speed: 'سرعت', density: 'چگالی' };
    for (const k in need) if (!(o[k] > 0) || !isFinite(o[k])) throw new Error(need[k] + ' باید عددی بزرگ‌تر از صفر باشد');
    if (o.exit >= o.entry) throw new Error('ضخامت خروجی باید کمتر از ضخامت ورودی باشد');
    if (!(o.handling >= 0)) throw new Error('زمان جابه‌جایی نمی‌تواند منفی یا خالی باشد');

    let targets;
    if (o.schedule && o.schedule.length) {
      targets = o.schedule;
      let prev = o.entry;
      for (const h of targets) {
        if (!(h > 0 && h < prev)) throw new Error('ضخامت‌های برنامه پاس باید مثبت و به‌ترتیب کاهشی باشند');
        prev = h;
      }
      if (Math.abs(targets[targets.length - 1] - o.exit) > 1e-9) throw new Error('آخرین عدد برنامه پاس باید برابر ضخامت خروجی باشد');
    } else {
      if (!(o.maxRed > 0 && o.maxRed < 100)) throw new Error('حداکثر کاهش هر پاس باید بین ۰ و ۱۰۰ باشد');
      targets = autoSchedule(o.entry, o.exit, o.maxRed);
      if (targets.length > 40) throw new Error('بیش از ۴۰ پاس لازم است؛ درصد کاهش را بررسی کنید');
    }

    let prev = o.entry;
    const passes = targets.map((h, i) => {
      const speed = o.speeds && o.speeds[i] > 0 ? o.speeds[i] : o.speed;
      const layers = o.doubling && i === targets.length - 1 ? 2 : 1;
      // kg / (kg/m3 × m × m) = m
      const length = o.weight / (o.density * 1000 * (h / 1000) * layers * (o.width / 1000));
      const p = { from: prev, to: h, red: (1 - h / prev) * 100, speed, length, run: length / speed, layers };
      prev = h;
      return p;
    });
    const run = passes.reduce((a, p) => a + p.run, 0);
    const handling = o.handling * passes.length;
    const total = run + handling;
    return { passes, run, handling, total, tph: o.weight / 1000 / (total / 60) };
  }

  const api = { calculate, autoSchedule, num, list };
  if (typeof module !== 'undefined') module.exports = api; else root.Rolling = api;
})(this);
