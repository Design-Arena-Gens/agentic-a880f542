(function(){
  const previewEl = document.getElementById('avatar-preview');
  const bgColorEl = document.getElementById('bgColor');
  const accentColorEl = document.getElementById('accentColor');
  const carColorEl = document.getElementById('carColor');
  const pngSizeEl = document.getElementById('pngSize');
  const sizeLabelEl = document.getElementById('previewSizeLabel');
  const btnRefresh = document.getElementById('btnRefresh');
  const btnDownloadSvg = document.getElementById('btnDownloadSvg');
  const btnDownloadPng = document.getElementById('btnDownloadPng');

  const defaultState = {
    bgColor: '#0b1221',
    accentColor: '#19c97a',
    carColor: '#eaeff5',
    pngSize: 512
  };

  function clamp(v, min, max){ return Math.max(min, Math.min(max, v)); }

  function hexToRgb(hex){
    const clean = hex.replace('#','');
    const bigint = parseInt(clean.length===3 ? clean.split('').map(c=>c+c).join('') : clean, 16);
    return { r: (bigint>>16)&255, g:(bigint>>8)&255, b: bigint&255 };
  }
  function rgbToHex({r,g,b}){
    const toH = (n)=>n.toString(16).padStart(2,'0');
    return `#${toH(r)}${toH(g)}${toH(b)}`;
  }
  function mix(hex, whiteHex, ratio){
    const a = hexToRgb(hex), b = hexToRgb(whiteHex);
    const r = clamp(Math.round(a.r*(1-ratio) + b.r*ratio), 0, 255);
    const g = clamp(Math.round(a.g*(1-ratio) + b.g*ratio), 0, 255);
    const bch = clamp(Math.round(a.b*(1-ratio) + b.b*ratio), 0, 255);
    return rgbToHex({r,g,b:bch});
  }
  function darken(hex, ratio){ return mix(hex, '#000000', ratio); }
  function lighten(hex, ratio){ return mix(hex, '#ffffff', ratio); }

  function buildCandles(accentColor){
    const candles = [];
    // x, top, bottom, bodyWidth
    const template = [
      { x:170, top:420, bottom:640, w:36 },
      { x:310, top:380, bottom:600, w:36 },
      { x:450, top:340, bottom:560, w:36 },
      { x:590, top:320, bottom:520, w:36 },
      { x:730, top:280, bottom:500, w:36 },
    ];
    const wickColor = lighten(accentColor, .25);
    const bodyColor = accentColor;
    for(const c of template){
      candles.push(`
        <line x1="${c.x}" y1="${c.top-50}" x2="${c.x}" y2="${c.bottom+50}" stroke="${wickColor}" stroke-width="6" stroke-linecap="round" />
        <rect x="${c.x - c.w/2}" y="${c.top}" width="${c.w}" height="${c.bottom - c.top}" rx="10" fill="${bodyColor}"/>
      `);
    }
    // rising guide line
    const guide = `M 150 540 C 250 460, 420 400, 730 320`;
    candles.push(`<path d="${guide}" fill="none" stroke="${lighten(accentColor,.4)}" stroke-width="8" stroke-linecap="round" stroke-dasharray="6 10" opacity=".6"/>`);
    return candles.join('\n');
  }

  function buildCarPath(carColor){
    const wheelStroke = darken(carColor, .6);
    const tire = darken(carColor, .85);
    const hub = lighten(carColor, .15);
    return `
      <g filter="url(#softShadow)">
        <path d="M 170 700 L 260 700 C 305 650 365 620 430 620 L 650 620 C 705 620 770 640 810 700 L 870 700 L 870 760 L 835 760 C 815 805 770 835 715 835 C 660 835 615 805 595 760 L 455 760 C 435 805 390 835 335 835 C 280 835 235 805 215 760 L 170 760 Z" fill="${carColor}"/>
        <rect x="470" y="635" width="150" height="50" rx="10" fill="${lighten(carColor,.05)}"/>
        <path d="M 300 620 L 430 620 L 430 670 L 260 670 C 270 650 285 635 300 620 Z" fill="${lighten(carColor,.1)}" opacity=".9"/>
        <path d="M 455 620 L 645 620 C 685 620 730 635 760 660 L 585 660 C 560 635 520 620 455 620 Z" fill="${lighten(carColor,.12)}" opacity=".95"/>
        <circle cx="330" cy="800" r="76" fill="${tire}" stroke="${wheelStroke}" stroke-width="8"/>
        <circle cx="330" cy="800" r="34" fill="${hub}"/>
        <circle cx="715" cy="800" r="76" fill="${tire}" stroke="${wheelStroke}" stroke-width="8"/>
        <circle cx="715" cy="800" r="34" fill="${hub}"/>
      </g>
    `;
  }

  function buildSVG({ bgColor, accentColor, carColor }){
    const bgOuter = darken(bgColor, .25);
    const bgInner = lighten(bgColor, .08);
    const gridStroke = lighten(bgColor, .2);

    return `<?xml version="1.0" encoding="UTF-8"?>
    <svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024" role="img" aria-label="Trade Day avatar">
      <defs>
        <radialGradient id="bgGrad" cx="50%" cy="38%" r="70%">
          <stop offset="0%" stop-color="${bgInner}"/>
          <stop offset="100%" stop-color="${bgOuter}"/>
        </radialGradient>
        <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="14" flood-color="#000" flood-opacity=".35"/>
        </filter>
      </defs>

      <g>
        <circle cx="512" cy="512" r="492" fill="url(#bgGrad)"/>

        <g opacity=".22">
          ${Array.from({length:10}).map((_,i)=>{
            const x=120 + i*80; return `<line x1="${x}" y1="140" x2="${x}" y2="680" stroke="${gridStroke}" stroke-width="2"/>`;
          }).join('')}
          ${Array.from({length:7}).map((_,i)=>{
            const y=180 + i*60; return `<line x1="120" y1="${y}" x2="900" y2="${y}" stroke="${gridStroke}" stroke-width="2"/>`;
          }).join('')}
        </g>

        <g>
          ${buildCandles(accentColor)}
        </g>

        ${buildCarPath(carColor)}
      </g>
    </svg>`;
  }

  function updatePreview(){
    const state = {
      bgColor: bgColorEl.value,
      accentColor: accentColorEl.value,
      carColor: carColorEl.value,
      pngSize: parseInt(pngSizeEl.value,10)
    };
    const svg = buildSVG(state);
    previewEl.innerHTML = svg;
    sizeLabelEl.textContent = `PNG: ${state.pngSize}?${state.pngSize}`;
  }

  function download(filename, blob){
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click();
    setTimeout(()=>{ URL.revokeObjectURL(url); a.remove(); }, 0);
  }

  function downloadSVG(){
    const svg = buildSVG({ bgColor: bgColorEl.value, accentColor: accentColorEl.value, carColor: carColorEl.value });
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    download('trade-day-avatar.svg', blob);
  }

  function downloadPNG(){
    const size = parseInt(pngSizeEl.value,10) || 512;
    const svg = buildSVG({ bgColor: bgColorEl.value, accentColor: accentColorEl.value, carColor: carColorEl.value });
    const svgBlob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = function(){
      const canvas = document.createElement('canvas');
      canvas.width = size; canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0,0,size,size);
      ctx.drawImage(img, 0, 0, size, size);
      canvas.toBlob((pngBlob)=>{
        download('trade-day-avatar.png', pngBlob);
        URL.revokeObjectURL(url);
      }, 'image/png');
    };
    img.onerror = function(){
      URL.revokeObjectURL(url);
      alert('?????? ???????? PNG');
    };
    img.src = url;
  }

  // Events
  [bgColorEl, accentColorEl, carColorEl, pngSizeEl].forEach(el=>{
    el.addEventListener('input', updatePreview);
    el.addEventListener('change', updatePreview);
  });
  btnRefresh.addEventListener('click', updatePreview);
  btnDownloadSvg.addEventListener('click', downloadSVG);
  btnDownloadPng.addEventListener('click', downloadPNG);

  // Init
  bgColorEl.value = defaultState.bgColor;
  accentColorEl.value = defaultState.accentColor;
  carColorEl.value = defaultState.carColor;
  pngSizeEl.value = String(defaultState.pngSize);
  updatePreview();
})();
