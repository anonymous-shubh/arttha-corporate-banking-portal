// ============================================
// Lightweight Chart Components (Pure CSS/SVG)
// ============================================

export function donutChart(segments, size = 140) {
  // segments: [{ label, value, color }]
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  if (total === 0) return '<div class="text-sm text-tertiary">No data</div>';

  let cumulative = 0;
  const gradientParts = [];
  const legendItems = [];

  for (const seg of segments) {
    const pct = (seg.value / total) * 100;
    gradientParts.push(`${seg.color} ${cumulative}% ${cumulative + pct}%`);
    cumulative += pct;
    legendItems.push(`
      <div style="display:flex;align-items:center;gap:6px;font-size:12px">
        <span style="width:8px;height:8px;border-radius:50%;background:${seg.color};flex-shrink:0"></span>
        <span style="color:var(--color-text-secondary)">${seg.label}</span>
        <span style="margin-left:auto;font-weight:500">${pct.toFixed(0)}%</span>
      </div>
    `);
  }

  return `
    <div style="display:flex;align-items:center;gap:24px">
      <div style="width:${size}px;height:${size}px;border-radius:50%;background:conic-gradient(${gradientParts.join(',')});position:relative;flex-shrink:0">
        <div style="position:absolute;inset:25%;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-direction:column">
          <div style="font-size:18px;font-weight:700;color:var(--color-text-primary)">${total.toLocaleString()}</div>
          <div style="font-size:10px;color:var(--color-text-tertiary)">Total</div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;flex:1">${legendItems.join('')}</div>
    </div>
  `;
}

export function barChart(labels, datasets, height = 200) {
  // datasets: [{ label, data:[], color }]
  const allValues = datasets.flatMap(d => d.data);
  const maxVal = Math.max(...allValues, 1);
  const barGroupWidth = 100 / labels.length;

  let barsHTML = '';
  labels.forEach((label, i) => {
    let groupBars = '';
    datasets.forEach((ds, di) => {
      const val = ds.data[i] || 0;
      const barHeight = (val / maxVal) * 100;
      const barWidth = datasets.length > 1 ? 40 / datasets.length : 50;
      const offset = di * (barWidth + 2);
      groupBars += `
        <div style="position:absolute;bottom:0;left:calc(50% - ${datasets.length * barWidth / 2}px + ${offset}px);width:${barWidth}px;height:${barHeight}%;background:${ds.color};border-radius:3px 3px 0 0;transition:height 0.5s ease" data-tooltip="${ds.label}: ${val.toLocaleString()}"></div>
      `;
    });

    barsHTML += `
      <div style="position:relative;flex:1;display:flex;flex-direction:column;align-items:center;height:100%">
        <div style="flex:1;position:relative;width:100%">${groupBars}</div>
        <div style="font-size:10px;color:var(--color-text-tertiary);margin-top:6px;white-space:nowrap">${label}</div>
      </div>
    `;
  });

  const legendHTML = datasets.map(ds => `
    <div style="display:flex;align-items:center;gap:6px;font-size:11px">
      <span style="width:8px;height:8px;border-radius:2px;background:${ds.color}"></span>
      <span style="color:var(--color-text-secondary)">${ds.label}</span>
    </div>
  `).join('');

  return `
    <div>
      <div style="display:flex;gap:12px;margin-bottom:12px">${legendHTML}</div>
      <div style="display:flex;gap:2px;height:${height}px;align-items:flex-end;border-bottom:1px solid var(--color-border);padding-bottom:0">
        ${barsHTML}
      </div>
    </div>
  `;
}

export function horizontalStackedBar(segments, height = 28) {
  // segments: [{ label, value, color }]
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  if (total === 0) return '';

  const barsHTML = segments.map(s => {
    const pct = (s.value / total) * 100;
    return `<div style="width:${pct}%;height:100%;background:${s.color};transition:width 0.5s" data-tooltip="${s.label}: ${s.value.toLocaleString()} (${pct.toFixed(0)}%)"></div>`;
  }).join('');

  const legendHTML = segments.map(s => `
    <div style="display:flex;align-items:center;gap:6px;font-size:11px">
      <span style="width:8px;height:8px;border-radius:2px;background:${s.color};flex-shrink:0"></span>
      <span style="color:var(--color-text-secondary)">${s.label}</span>
      <span style="font-weight:500">${s.value.toLocaleString()}</span>
    </div>
  `).join('');

  return `
    <div>
      <div style="display:flex;height:${height}px;border-radius:6px;overflow:hidden;gap:2px">${barsHTML}</div>
      <div style="display:flex;gap:16px;margin-top:10px;flex-wrap:wrap">${legendHTML}</div>
    </div>
  `;
}

export function sparkline(values, color = 'var(--color-accent)', width = 80, height = 30) {
  if (!values || values.length < 2) return '';

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * width;
    const y = height - ((v - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <polyline points="${points}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
}