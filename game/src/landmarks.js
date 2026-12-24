// SALTWIND CARAVAN — landmark, character and wind-yacht drawing.
// Everything is vector shapes on the one canvas: caravan tents with
// striped canvas, a turning windmill, whale ribs, an observatory dome,
// market stalls, a crater beacon. `t` is seconds, for blades, flags,
// lantern flicker and sail sway; `night` 0..1 warms the windows.

const TAU = Math.PI * 2;

function shadow(g, x, y, rx, ry) {
  g.fillStyle = 'rgba(52,38,24,0.28)';
  g.beginPath(); g.ellipse(x + rx * 0.22, y, rx, ry, 0, 0, TAU); g.fill();
}
function tent(g, x, y, s, stripe, t) {
  shadow(g, x, y, 46 * s, 13 * s);
  g.fillStyle = '#f4e7c8';
  g.beginPath(); g.moveTo(x - 46 * s, y); g.lineTo(x, y - 58 * s); g.lineTo(x + 46 * s, y); g.closePath(); g.fill();
  g.fillStyle = stripe;
  for (const f of [-0.62, -0.2, 0.22, 0.64]) {
    g.beginPath();
    g.moveTo(x + f * 46 * s - 7 * s, y); g.lineTo(x + f * 8 * s, y - 58 * s);
    g.lineTo(x + f * 46 * s + 7 * s, y); g.closePath(); g.fill();
  }
  g.fillStyle = '#4a3220';
  g.beginPath(); g.moveTo(x - 11 * s, y); g.lineTo(x, y - 30 * s); g.lineTo(x + 11 * s, y); g.closePath(); g.fill();
  flag(g, x, y - 58 * s, 16 * s, stripe, t);
}
function flag(g, x, y, s, col, t) {
  g.strokeStyle = '#5a4028'; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s * 1.15); g.stroke();
  const w = Math.sin(t * 5 + x * 0.05) * 3;
  g.fillStyle = col; g.beginPath();
  g.moveTo(x, y - s * 1.15); g.quadraticCurveTo(x + s * 0.8, y - s * 1.02 + w, x + s * 1.5, y - s * 0.86 + w);
  g.quadraticCurveTo(x + s * 0.8, y - s * 0.72 + w, x, y - s * 0.62);
  g.closePath(); g.fill();
}
function lantern(g, x, y, t, night) {
  const fl = 0.75 + 0.25 * Math.sin(t * 9 + x);
  if (night > 0.05) {
    const grad = g.createRadialGradient(x, y, 2, x, y, 46 * fl);
    grad.addColorStop(0, `rgba(255,196,96,${0.5 * night})`);
    grad.addColorStop(1, 'rgba(255,196,96,0)');
    g.fillStyle = grad; g.beginPath(); g.arc(x, y, 46 * fl, 0, TAU); g.fill();
  }
  g.fillStyle = '#3a2a1a'; g.fillRect(x - 4, y - 7, 8, 13);
  g.fillStyle = '#ffd98a'; g.fillRect(x - 2.6, y - 5, 5.2, 9);
}
function wagon(g, x, y, s, col, t, sunk = 0) {
  shadow(g, x, y, 58 * s, 14 * s);
  g.save(); g.translate(x, y); g.rotate(sunk);
  g.fillStyle = '#7a5230'; g.fillRect(-52 * s, -26 * s, 104 * s, 20 * s);
  g.fillStyle = col;
  g.beginPath(); g.moveTo(-50 * s, -24 * s);
  g.quadraticCurveTo(0, -78 * s, 50 * s, -24 * s); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 3 * s;
  for (const f of [-0.55, 0, 0.55]) {
    g.beginPath(); g.moveTo(f * 88 * s, -24 * s);
    g.quadraticCurveTo(f * 40 * s, -72 * s, f * 12 * s, -66 * s); g.stroke();
  }
  for (const dx of [-34, 34]) {
    g.strokeStyle = '#4a3220'; g.lineWidth = 5 * s;
    g.beginPath(); g.arc(dx * s, -2 * s, 15 * s, 0, TAU); g.stroke();
    g.lineWidth = 3 * s;
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 4;
      g.beginPath(); g.moveTo(dx * s - Math.cos(a) * 14 * s, -2 * s - Math.sin(a) * 14 * s);
      g.lineTo(dx * s + Math.cos(a) * 14 * s, -2 * s + Math.sin(a) * 14 * s); g.stroke();
    }
  }
  g.restore();
  lantern(g, x + 56 * s, y - 34 * s, t, 0.6);
}

export function drawLandmark(g, lm, t, night, lit) {
  const { x, y, kind } = lm;
  g.save(); g.translate(x, y);
  switch (kind) {
    case 'tents':
      tent(g, -95, 6, 1.05, '#b23a48', t); tent(g, 8, -26, 1.25, '#1f7a6d', t);
      tent(g, 105, 12, 0.95, '#c96a1e', t); wagon(g, -8, 58, 0.95, '#38618c', t);
      lantern(g, -52, 34, t, night); lantern(g, 62, 40, t + 2, night);
      break;
    case 'spire': {
      shadow(g, 0, 4, 52, 14);
      const grad = g.createLinearGradient(-40, 0, 40, 0);
      grad.addColorStop(0, '#e8dcc0'); grad.addColorStop(0.5, '#fffaf0'); grad.addColorStop(1, '#c9b48c');
      g.fillStyle = grad; g.beginPath();
      g.moveTo(-44, 4); g.lineTo(-13, -168); g.lineTo(2, -196); g.lineTo(20, -120); g.lineTo(46, 4);
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(178,152,104,0.7)'; g.lineWidth = 2.4;
      for (const f of [0.25, 0.45, 0.65, 0.82]) {
        g.beginPath(); g.moveTo(-44 + f * 30, 4 - f * 180); g.lineTo(46 - f * 34, 4 - f * 168); g.stroke();
      }
      flag(g, 2, -196, 15, '#b23a48', t);
      break;
    }
    case 'cairn': {
      shadow(g, 0, 4, 40, 11);
      const cols = ['#a89878', '#c2b08a', '#8f7f5e', '#d3c096', '#a89878'];
      cols.forEach((c, i) => {
        g.fillStyle = c;
        g.beginPath(); g.ellipse((i % 2 ? 4 : -4), -8 - i * 17, 34 - i * 5.5, 13 - i * 1.4, 0, 0, TAU); g.fill();
      });
      flag(g, 0, -96, 14, '#1f7a6d', t);
      lantern(g, 44, -6, t, night);
      break;
    }
    case 'windmill': {
      shadow(g, 0, 6, 62, 15);
      g.fillStyle = '#e8dcc2'; g.beginPath();
      g.moveTo(-38, 4); g.lineTo(-24, -118); g.lineTo(24, -118); g.lineTo(38, 4); g.closePath(); g.fill();
      g.fillStyle = '#b23a48'; g.beginPath();
      g.moveTo(-32, -116); g.lineTo(0, -152); g.lineTo(32, -116); g.closePath(); g.fill();
      g.fillStyle = '#4a3220'; g.fillRect(-11, -44, 22, 48);
      g.fillStyle = night > 0.3 ? '#ffd98a' : '#7a94a8'; g.fillRect(-8, -96, 16, 18);
      // Four sail blades, turning with the wind.
      g.save(); g.translate(0, -128); g.rotate(t * 0.55);
      for (let k = 0; k < 4; k++) {
        g.rotate(Math.PI / 2);
        g.strokeStyle = '#5a4028'; g.lineWidth = 5;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -86); g.stroke();
        g.fillStyle = 'rgba(246,234,210,0.95)';
        g.beginPath(); g.moveTo(3, -84); g.lineTo(30, -72); g.lineTo(30, -26); g.lineTo(3, -20);
        g.closePath(); g.fill();
        g.strokeStyle = 'rgba(178,58,72,0.8)'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(30, -72); g.lineTo(30, -26); g.stroke();
      }
      g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill();
      g.restore();
      tent(g, 92, 16, 0.8, '#38618c', t);
      break;
    }
    case 'mirror': {
      const grad = g.createRadialGradient(-30, -26, 8, 0, 0, 130);
      grad.addColorStop(0, '#c8f6ea'); grad.addColorStop(0.6, '#3fbfae'); grad.addColorStop(1, '#1d7f86');
      g.fillStyle = 'rgba(250,246,230,0.95)';
      g.beginPath(); g.ellipse(0, 0, 138, 76, -0.12, 0, TAU); g.fill();
      g.fillStyle = grad;
      g.beginPath(); g.ellipse(0, 0, 128, 68, -0.12, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 16; i++) {
        const a = i * 2.4 + t * 0.4;
        g.fillRect(Math.cos(a) * (30 + (i * 37) % 85), Math.sin(a) * 40, 5, 2.4);
      }
      // Standing stones + prayer flags around the mirror.
      for (const [dx, dy, h] of [[-128, -38, 64], [126, -44, 78], [96, 52, 52], [-104, 48, 58]]) {
        shadow(g, dx, dy + 4, 20, 7);
        g.fillStyle = '#e8e0cc'; g.beginPath();
        g.moveTo(dx - 15, dy + 4); g.lineTo(dx - 7, dy - h); g.lineTo(dx + 9, dy - h - 8);
        g.lineTo(dx + 16, dy + 4); g.closePath(); g.fill();
      }
      const cols = ['#b23a48', '#f2d492', '#1f7a6d', '#38618c', '#c96a1e'];
      g.strokeStyle = 'rgba(90,64,40,0.7)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(-128, -96); g.quadraticCurveTo(0, -52, 126, -116); g.stroke();
      for (let i = 0; i < 9; i++) {
        const f = i / 8, px = -128 + f * 254, py = -96 + Math.sin(f * Math.PI) * 34 - f * 20;
        g.fillStyle = cols[i % 5];
        g.beginPath(); g.moveTo(px - 8, py); g.lineTo(px + 8, py); g.lineTo(px, py + 16); g.closePath(); g.fill();
      }
      break;
    }
    case 'raft': {
      shadow(g, 0, 10, 86, 20);
      g.fillStyle = '#8a6238';
      for (let i = -3; i <= 3; i++) g.fillRect(-84, i * 13 - 5, 168, 10);
      tent(g, -34, -4, 0.85, '#1f7a6d', t);
      g.strokeStyle = '#5a4028'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(52, -6); g.lineTo(52, -96); g.stroke();
      g.fillStyle = '#f6ead2'; g.beginPath();
      g.moveTo(54, -94); g.quadraticCurveTo(102, -62, 54, -30); g.closePath(); g.fill();
      g.fillStyle = '#bfe9ff';
      for (const [dx, dy] of [[66, 16], [84, 6], [48, 24]]) {
        g.beginPath(); g.arc(dx, dy, 6, 0, TAU); g.fill();
      }
      break;
    }
    case 'chapel': {
      shadow(g, 0, 6, 70, 15);
      g.fillStyle = '#fbf4e2'; g.fillRect(-56, -84, 112, 88);
      g.strokeStyle = 'rgba(178,152,104,0.65)'; g.lineWidth = 2;
      for (let ry = -66; ry < 0; ry += 18) { g.beginPath(); g.moveTo(-56, ry); g.lineTo(56, ry); g.stroke(); }
      for (let rx = -28; rx < 56; rx += 28) { g.beginPath(); g.moveTo(rx, -84); g.lineTo(rx, 4); g.stroke(); }
      g.fillStyle = '#38618c'; g.beginPath();
      g.moveTo(-66, -82); g.lineTo(0, -132); g.lineTo(66, -82); g.closePath(); g.fill();
      g.fillStyle = '#4a3220'; g.beginPath();
      g.moveTo(-14, 4); g.lineTo(-14, -40); g.quadraticCurveTo(0, -56, 14, -40); g.lineTo(14, 4);
      g.closePath(); g.fill();
      g.fillStyle = night > 0.3 ? '#ffd98a' : '#a8c8d8';
      g.beginPath(); g.arc(0, -96, 13, 0, TAU); g.fill();
      g.strokeStyle = '#f2d492'; g.lineWidth = 3.4;
      g.beginPath(); g.moveTo(0, -150); g.lineTo(0, -128); g.moveTo(-9, -142); g.lineTo(9, -142); g.stroke();
      lantern(g, -70, -8, t, night); lantern(g, 70, -8, t + 1.4, night);
      break;
    }
    case 'dome': {
      shadow(g, 0, 6, 74, 16);
      g.fillStyle = '#d9c8a8'; g.fillRect(-58, -70, 116, 74);
      g.fillStyle = '#b8a078'; g.fillRect(-58, -70, 116, 12);
      const grad = g.createLinearGradient(-60, -140, 60, -60);
      grad.addColorStop(0, '#7a94c8'); grad.addColorStop(0.55, '#4a5f9e'); grad.addColorStop(1, '#2c3e70');
      g.fillStyle = grad; g.beginPath(); g.arc(0, -70, 58, Math.PI, 0); g.closePath(); g.fill();
      g.fillStyle = '#f2d492';
      for (let i = 0; i < 12; i++) {
        const a = Math.PI + (i / 11) * Math.PI;
        g.fillRect(Math.cos(a) * 46 - 2, -70 + Math.sin(a) * 46 - 2, 4, 4);
      }
      // Telescope slit + brass tube aimed at the wind.
      g.save(); g.translate(18, -104); g.rotate(-0.62 + Math.sin(t * 0.3) * 0.05);
      g.fillStyle = '#c9962e'; g.fillRect(-6, -52, 12, 58);
      g.fillStyle = '#8a6420'; g.fillRect(-8, -58, 16, 10);
      g.restore();
      g.fillStyle = '#4a3220'; g.fillRect(-12, -42, 24, 46);
      g.fillStyle = night > 0.3 ? '#ffd98a' : '#7a94a8';
      g.fillRect(-44, -52, 16, 20); g.fillRect(28, -52, 16, 20);
      flag(g, -58, -70, 14, '#5b4a8a', t);
      break;
    }
    case 'gate': {
      for (const s of [-1, 1]) {
        shadow(g, s * 78, 6, 44, 13);
        const grad = g.createLinearGradient(s * 78 - 36, 0, s * 78 + 36, 0);
        grad.addColorStop(0, '#a8552f'); grad.addColorStop(0.5, '#cf7440'); grad.addColorStop(1, '#8a4526');
        g.fillStyle = grad; g.beginPath();
        g.moveTo(s * 78 - 38, 4); g.lineTo(s * 78 - 28, -148); g.lineTo(s * 78 + 28, -148);
        g.lineTo(s * 78 + 38, 4); g.closePath(); g.fill();
        g.fillStyle = '#e8a06a'; g.fillRect(s * 78 - 32, -160, 64, 14);
        g.strokeStyle = 'rgba(255,205,160,0.65)'; g.lineWidth = 3;
        for (const f of [-108, -72, -36]) {
          g.beginPath(); g.moveTo(s * 78 - 34, f); g.lineTo(s * 78 + 34, f); g.stroke();
        }
        lantern(g, s * 78, -122, t + s, Math.max(night, 0.45));
      }
      g.fillStyle = '#7a5230'; g.fillRect(-78, -158, 156, 13);
      // Bronze bell, swaying.
      g.save(); g.translate(0, -145); g.rotate(Math.sin(t * 1.6) * 0.14);
      g.strokeStyle = '#4a3220'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 16); g.stroke();
      const bg = g.createLinearGradient(-20, 16, 20, 60);
      bg.addColorStop(0, '#e8c268'); bg.addColorStop(1, '#9a7428');
      g.fillStyle = bg; g.beginPath();
      g.moveTo(-9, 16); g.quadraticCurveTo(-22, 44, -24, 58); g.lineTo(24, 58);
      g.quadraticCurveTo(22, 44, 9, 16); g.closePath(); g.fill();
      g.fillRect(-26, 58, 52, 7);
      g.restore();
      flag(g, -78, -160, 15, '#b23a48', t); flag(g, 78, -160, 15, '#f2d492', t + 1);
      break;
    }
    case 'tower': {
      shadow(g, 0, 6, 46, 13);
      g.fillStyle = '#c9b48c'; g.beginPath();
      g.moveTo(-30, 4); g.lineTo(-20, -132); g.lineTo(20, -132); g.lineTo(30, 4); g.closePath(); g.fill();
      g.fillStyle = '#7a5230'; g.fillRect(-34, -146, 68, 16);
      g.fillStyle = '#b23a48'; g.beginPath();
      g.moveTo(-40, -144); g.lineTo(0, -182); g.lineTo(40, -144); g.closePath(); g.fill();
      g.fillStyle = night > 0.3 ? '#ffd98a' : '#7a94a8'; g.fillRect(-9, -124, 18, 20);
      g.fillStyle = '#4a3220'; g.fillRect(-10, -40, 20, 44);
      flag(g, 0, -182, 15, '#c96a1e', t);
      lantern(g, 40, -10, t, night);
      break;
    }
    case 'stalls': {
      const cols = ['#b23a48', '#1f7a6d', '#c96a1e', '#5b4a8a'];
      [-118, -40, 40, 118].forEach((dx, i) => {
        shadow(g, dx, 8, 44, 11);
        g.fillStyle = '#7a5230'; g.fillRect(dx - 36, -34, 72, 38);
        for (let sIdx = 0; sIdx < 6; sIdx++) {
          g.fillStyle = sIdx % 2 ? '#f6ead2' : cols[i];
          g.beginPath();
          g.moveTo(dx - 44 + sIdx * 15, -34); g.lineTo(dx - 30 + sIdx * 8, -68);
          g.lineTo(dx - 18 + sIdx * 8, -68); g.lineTo(dx - 30 + sIdx * 15, -34);
          g.closePath(); g.fill();
        }
        // Goods: jars, silk bolts, fruit pyramids.
        const goods = ['#e86a92', '#f2d492', '#3fbfae', '#e08a5c'];
        for (let k = 0; k < 5; k++) {
          g.fillStyle = goods[(i + k) % 4];
          g.beginPath(); g.arc(dx - 26 + k * 13, -40 - (k % 2) * 6, 6.5, 0, TAU); g.fill();
        }
        lantern(g, dx + 40, -44, t + i, night);
      });
      wagon(g, 0, 66, 0.9, '#b23a48', t); tent(g, -150, 52, 0.85, '#c96a1e', t);
      tent(g, 152, 56, 0.85, '#1f7a6d', t);
      break;
    }
    case 'well': {
      shadow(g, 0, 8, 52, 14);
      g.fillStyle = '#a89878'; g.beginPath(); g.ellipse(0, -8, 46, 20, 0, 0, TAU); g.fill();
      g.fillStyle = '#1d5f6e'; g.beginPath(); g.ellipse(0, -12, 36, 14, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(168,236,220,0.85)'; g.beginPath(); g.ellipse(-10, -16, 16, 5, -0.2, 0, TAU); g.fill();
      g.strokeStyle = '#5a4028'; g.lineWidth = 7;
      g.beginPath(); g.moveTo(-44, -6); g.lineTo(-44, -92); g.moveTo(44, -6); g.lineTo(44, -92); g.stroke();
      g.fillStyle = '#38618c'; g.beginPath();
      g.moveTo(-58, -90); g.lineTo(0, -124); g.lineTo(58, -90); g.closePath(); g.fill();
      g.strokeStyle = '#3a2a1a'; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(0, -104); g.lineTo(0, -58); g.stroke();
      g.fillStyle = '#7a5230'; g.fillRect(-11, -58, 22, 18);
      g.fillStyle = '#3fbfae'; g.fillRect(-11, -58, 22, 5);
      // The other eleven buckets, lined up in a row.
      for (let i = 0; i < 6; i++) {
        g.fillStyle = i % 2 ? '#8a6238' : '#6e4c2c';
        g.fillRect(-92 + i * 17, -14, 13, 14);
      }
      break;
    }
    case 'kite': {
      shadow(g, 0, 6, 90, 18);
      g.fillStyle = '#b8a15e'; g.beginPath(); g.ellipse(0, 8, 120, 30, 0, Math.PI, TAU); g.fill();
      g.fillStyle = '#cdb26a'; g.beginPath(); g.ellipse(0, 4, 92, 24, 0, Math.PI, TAU); g.fill();
      // Three kites dancing on strings.
      const kites = [[-70, -150, '#b23a48'], [6, -196, '#1f7a6d'], [78, -138, '#c96a1e']];
      for (const [kx, ky, col] of kites) {
        const sway = Math.sin(t * 1.7 + kx) * 12, bob = Math.cos(t * 2.3 + kx) * 7;
        g.strokeStyle = 'rgba(74,50,32,0.65)'; g.lineWidth = 1.8;
        g.beginPath(); g.moveTo(0, -16);
        g.quadraticCurveTo(kx * 0.5 + sway, ky * 0.55, kx + sway, ky + bob); g.stroke();
        g.save(); g.translate(kx + sway, ky + bob); g.rotate(Math.sin(t * 2 + kx) * 0.22);
        g.fillStyle = col; g.beginPath();
        g.moveTo(0, -30); g.lineTo(22, 0); g.lineTo(0, 38); g.lineTo(-22, 0); g.closePath(); g.fill();
        g.fillStyle = '#f6ead2'; g.beginPath();
        g.moveTo(0, -30); g.lineTo(22, 0); g.lineTo(0, 0); g.closePath(); g.fill();
        g.strokeStyle = col; g.lineWidth = 2.4; g.beginPath();
        g.moveTo(0, 38); g.quadraticCurveTo(10, 58, -4, 76); g.stroke();
        g.restore();
      }
      flag(g, 0, -18, 14, '#a03a6d', t);
      break;
    }
    case 'ribs': {
      shadow(g, 0, 8, 130, 20);
      for (let i = 0; i < 7; i++) {
        const dx = -108 + i * 36, h = 118 - Math.abs(i - 3) * 17;
        g.strokeStyle = '#f2e8d2'; g.lineWidth = 13 - Math.abs(i - 3);
        g.lineCap = 'round'; g.beginPath();
        g.moveTo(dx, 6); g.quadraticCurveTo(dx - 6, -h, dx + 34, -h - 26); g.stroke();
        g.strokeStyle = 'rgba(178,152,104,0.8)'; g.lineWidth = 3; g.beginPath();
        g.moveTo(dx + 5, 4); g.quadraticCurveTo(dx, -h + 4, dx + 36, -h - 20); g.stroke();
      }
      // Skull half-buried at the east end.
      g.fillStyle = '#f6efdc'; g.beginPath(); g.ellipse(150, -16, 44, 27, -0.18, 0, TAU); g.fill();
      g.beginPath(); g.moveTo(178, -8); g.lineTo(226, 8); g.lineTo(176, 14); g.closePath(); g.fill();
      g.fillStyle = '#4a3a28'; g.beginPath(); g.arc(142, -22, 10, 0, TAU); g.fill();
      lantern(g, -128, -8, t, night); lantern(g, 118, 16, t + 2, night);
      break;
    }
    case 'duneflag': {
      g.fillStyle = 'rgba(205,178,126,0.9)'; g.beginPath();
      g.moveTo(-150, 10); g.quadraticCurveTo(-30, -96, 90, -58);
      g.quadraticCurveTo(150, -38, 168, 10); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,250,232,0.95)'; g.beginPath();
      g.moveTo(-150, 10); g.quadraticCurveTo(-30, -96, 90, -58);
      g.quadraticCurveTo(20, -52, -70, -6); g.closePath(); g.fill();
      // Glass shards glittering on the crown.
      for (let i = 0; i < 9; i++) {
        const dx = -90 + i * 24, dy = -34 - Math.sin(i * 1.3) * 26;
        g.fillStyle = i % 2 ? 'rgba(140,220,255,0.85)' : 'rgba(255,255,255,0.9)';
        g.beginPath(); g.moveTo(dx, dy); g.lineTo(dx + 7, dy - 20); g.lineTo(dx + 14, dy);
        g.closePath(); g.fill();
      }
      flag(g, 6, -84, 17, '#b23a48', t);
      break;
    }
    case 'wagon':
      wagon(g, 0, 16, 1.25, '#5b4a8a', t, 0.16);
      g.fillStyle = 'rgba(236,217,168,0.85)';
      g.beginPath(); g.ellipse(-30, 26, 92, 20, 0.1, 0, TAU); g.fill();
      g.fillStyle = '#e8c268';
      for (const [dx, dy] of [[-78, 18], [64, 26], [86, 12]]) {
        g.beginPath(); g.moveTo(dx - 9, dy + 10); g.quadraticCurveTo(dx, dy - 14, dx + 9, dy + 10);
        g.closePath(); g.fill();
      }
      flag(g, 40, -58, 13, '#5b4a8a', t);
      break;
    case 'crystals': {
      shadow(g, 0, 8, 96, 18);
      const shards = [[-70, 74, '#7fd4ff'], [-34, 118, '#b49aff'], [4, 152, '#8fe8ff'],
        [42, 104, '#c8a8ff'], [76, 66, '#7fd4ff'], [-6, 84, '#e6f4ff']];
      for (const [dx, h, col] of shards) {
        const grad = g.createLinearGradient(dx - 16, 0, dx + 16, 0);
        grad.addColorStop(0, col); grad.addColorStop(0.5, '#ffffff'); grad.addColorStop(1, col);
        g.fillStyle = grad; g.globalAlpha = 0.92; g.beginPath();
        g.moveTo(dx - 17, 6); g.lineTo(dx - 5, -h); g.lineTo(dx + 7, -h - 16); g.lineTo(dx + 18, 6);
        g.closePath(); g.fill(); g.globalAlpha = 1;
      }
      if (night > 0.1) {
        const grad = g.createRadialGradient(0, -60, 6, 0, -60, 150);
        grad.addColorStop(0, `rgba(140,220,255,${0.34 * night})`);
        grad.addColorStop(1, 'rgba(140,220,255,0)');
        g.fillStyle = grad; g.beginPath(); g.arc(0, -60, 150, 0, TAU); g.fill();
      }
      break;
    }
    case 'beacon': {
      shadow(g, 0, 8, 66, 16);
      const towerGrad = g.createLinearGradient(-44, 0, 44, 0);
      towerGrad.addColorStop(0, '#6a6196'); towerGrad.addColorStop(0.5, '#8d82b8');
      towerGrad.addColorStop(1, '#4c4470');
      g.fillStyle = towerGrad; g.beginPath();
      g.moveTo(-44, 6); g.lineTo(-26, -150); g.lineTo(26, -150); g.lineTo(44, 6); g.closePath(); g.fill();
      g.fillStyle = '#f2d492'; g.fillRect(-32, -164, 64, 16);
      g.fillStyle = '#ffd98a'; g.fillRect(-9, -96, 18, 26); g.fillRect(-8, -52, 16, 22);
      g.strokeStyle = '#3c3557'; g.lineWidth = 2.4;
      g.strokeRect(-9, -96, 18, 26); g.strokeRect(-8, -52, 16, 22);
      g.strokeStyle = 'rgba(140,220,255,0.7)'; g.lineWidth = 3;
      for (const f of [-118, -80, -42]) {
        g.beginPath(); g.moveTo(-36 + (f + 150) * 0.05, f); g.lineTo(36 - (f + 150) * 0.05, f); g.stroke();
      }
      // The star-crystal heart: dim until lit, then a beam to the sky.
      const pulse = lit ? 0.85 + 0.15 * Math.sin(t * 3) : 0.35;
      if (lit) {
        const beam = g.createLinearGradient(0, -196, 0, -720);
        beam.addColorStop(0, `rgba(190,240,255,${0.92 * pulse})`);
        beam.addColorStop(1, 'rgba(190,240,255,0)');
        g.fillStyle = beam; g.beginPath();
        g.moveTo(-13, -196); g.lineTo(-64, -720); g.lineTo(64, -720); g.lineTo(13, -196);
        g.closePath(); g.fill();
        const halo = g.createRadialGradient(0, -196, 4, 0, -196, 170);
        halo.addColorStop(0, `rgba(190,240,255,${0.55 * pulse})`);
        halo.addColorStop(1, 'rgba(190,240,255,0)');
        g.fillStyle = halo; g.beginPath(); g.arc(0, -196, 170, 0, TAU); g.fill();
      }
      const cg = g.createRadialGradient(-8, -212, 4, 0, -196, 42);
      cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.5, lit ? '#a8ecff' : '#7a86b8');
      cg.addColorStop(1, lit ? '#3f9fd8' : '#454e78');
      g.fillStyle = cg; g.beginPath();
      g.moveTo(0, -240); g.lineTo(24, -196); g.lineTo(0, -152); g.lineTo(-24, -196);
      g.closePath(); g.fill();
      g.strokeStyle = '#f2d492'; g.lineWidth = 4;
      g.beginPath(); g.arc(0, -196, 36, 0, TAU); g.stroke();
      lantern(g, -58, -6, t, Math.max(night, 0.4)); lantern(g, 58, -6, t + 1, Math.max(night, 0.4));
      break;
    }
  }
  g.restore();
}

// A robed figure: keeper or runner. `dir` -1/1 flips the scarf and face;
// `walk` is a phase for the bob; the runner wears the red scarf.
export function drawPerson(g, x, y, robe, hat, dir, walk, isRunner, t) {
  shadow(g, x, y + 2, 17, 6);
  const bob = Math.abs(Math.sin(walk)) * 3.2;
  const sway = Math.sin(walk) * 2.4;
  g.save(); g.translate(x, y - bob);
  // Robe: a bell with a sash, hem swinging as they walk.
  g.fillStyle = robe; g.beginPath();
  g.moveTo(-6, -34); g.quadraticCurveTo(-16 + sway, -12, -15 + sway * 1.6, 0);
  g.lineTo(15 + sway * 1.6, 0); g.quadraticCurveTo(16 + sway, -12, 6, -34);
  g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.22)';
  g.beginPath(); g.moveTo(-6, -34); g.quadraticCurveTo(-12 + sway, -14, -11 + sway * 1.6, 0);
  g.lineTo(-3, 0); g.quadraticCurveTo(-4, -16, -1, -34); g.closePath(); g.fill();
  g.fillStyle = '#f2d492'; g.fillRect(-9, -20, 18, 5);
  // Arms.
  g.strokeStyle = robe; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-6, -30); g.lineTo(-13 - sway, -14); g.stroke();
  g.beginPath(); g.moveTo(6, -30); g.lineTo(13 + sway, -14); g.stroke();
  // Head, hat, face.
  g.fillStyle = '#e8b88a'; g.beginPath(); g.arc(0, -42, 10.5, 0, TAU); g.fill();
  g.fillStyle = hat; g.beginPath(); g.ellipse(0, -49, 17, 5.5, 0, 0, TAU); g.fill();
  g.beginPath(); g.arc(0, -50, 10, Math.PI, 0); g.fill();
  g.fillStyle = '#33241a';
  g.beginPath(); g.arc(dir * 4.4 - 3.4, -42, 1.7, 0, TAU); g.fill();
  g.beginPath(); g.arc(dir * 4.4 + 3.4, -42, 1.7, 0, TAU); g.fill();
  g.strokeStyle = '#8a5a3a'; g.lineWidth = 1.8;
  g.beginPath(); g.arc(dir * 4.4, -37.5, 3.4, 0.25, Math.PI - 0.25); g.stroke();
  if (isRunner) {
    // The red scarf streams behind, longer the faster the wind.
    const fl = Math.sin(t * 7) * 4;
    g.fillStyle = '#c62f3d'; g.beginPath();
    g.moveTo(-dir * 6, -36);
    g.quadraticCurveTo(-dir * 30, -34 + fl, -dir * 46, -26 + fl * 1.6);
    g.quadraticCurveTo(-dir * 28, -24 + fl, -dir * 6, -27);
    g.closePath(); g.fill();
    g.fillRect(-8, -38, 16, 7);
    // Route-book satchel.
    g.fillStyle = '#7a5230'; g.fillRect(dir * 8 - 6, -24, 13, 15);
    g.fillStyle = '#f2d492'; g.fillRect(dir * 8 - 6, -24, 13, 4);
  }
  g.restore();
}

// The wind-yacht: a wheeled hull under a great canvas wing. Drawn
// pointing +x, rotated by the caller to its heading; `speed` bellies
// the sail and throws dust from the wheels.
export function drawYacht(g, x, y, heading, speed, t, aboard) {
  shadow(g, x, y + 14, 62, 16);
  g.save(); g.translate(x, y); g.rotate(heading);
  const belly = 10 + Math.min(26, speed * 0.09) + Math.sin(t * 3.2) * 3;
  // Mast and sail first (behind the hull from this angle).
  g.strokeStyle = '#5a4028'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(6, -6); g.lineTo(6, -124); g.stroke();
  g.beginPath(); g.moveTo(6, -14); g.lineTo(-74, -9); g.stroke();
  const sail = g.createLinearGradient(6, -124, -74, -10);
  sail.addColorStop(0, '#fff6e0'); sail.addColorStop(1, '#f0dcb2');
  g.fillStyle = sail; g.beginPath();
  g.moveTo(6, -122);
  g.quadraticCurveTo(-42 - belly, -72, -72, -12);
  g.lineTo(6, -12); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(178,58,72,0.85)'; g.lineWidth = 4; g.beginPath();
  g.moveTo(6, -122); g.quadraticCurveTo(-42 - belly, -72, -72, -12); g.stroke();
  // Saltwind sun emblem on the canvas.
  g.fillStyle = '#c62f3d'; g.beginPath(); g.arc(-24 - belly * 0.4, -64, 13, 0, TAU); g.fill();
  g.strokeStyle = '#c62f3d'; g.lineWidth = 3.4;
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + t * 0.2;
    g.beginPath();
    g.moveTo(-24 - belly * 0.4 + Math.cos(a) * 17, -64 + Math.sin(a) * 17);
    g.lineTo(-24 - belly * 0.4 + Math.cos(a) * 24, -64 + Math.sin(a) * 24);
    g.stroke();
  }
  // Jib.
  g.fillStyle = 'rgba(246,234,210,0.95)'; g.beginPath();
  g.moveTo(9, -112); g.quadraticCurveTo(38 + belly * 0.4, -64, 58, -16);
  g.lineTo(9, -16); g.closePath(); g.fill();
  flag(g, 6, -118, 13, '#b23a48', t);
  // Hull: a boat that never met water.
  const hull = g.createLinearGradient(0, -26, 0, 16);
  hull.addColorStop(0, '#a86a3a'); hull.addColorStop(1, '#6e4423');
  g.fillStyle = hull; g.beginPath();
  g.moveTo(-62, -18); g.quadraticCurveTo(-58, 8, -30, 13);
  g.lineTo(38, 13); g.quadraticCurveTo(64, 6, 70, -20);
  g.lineTo(52, -24); g.quadraticCurveTo(0, -14, -46, -24);
  g.closePath(); g.fill();
  g.strokeStyle = '#f2d492'; g.lineWidth = 3.4; g.beginPath();
  g.moveTo(-60, -14); g.quadraticCurveTo(0, -4, 66, -16); g.stroke();
  // Cargo: salt sacks and a barrel.
  g.fillStyle = '#e8dcc2';
  g.beginPath(); g.ellipse(-36, -20, 15, 10, 0.2, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(-18, -23, 13, 9, -0.15, 0, TAU); g.fill();
  g.fillStyle = '#7a5230'; g.fillRect(30, -34, 17, 20);
  g.strokeStyle = '#4a3220'; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(30, -28); g.lineTo(47, -28); g.moveTo(30, -19); g.lineTo(47, -19); g.stroke();
  // Wheels with spokes, spinning with speed.
  for (const [wx, wr] of [[-40, 15], [42, 15], [2, 11]]) {
    g.save(); g.translate(wx, 15); g.rotate(t * speed * 0.045 + wx);
    g.strokeStyle = '#4a3220'; g.lineWidth = 4.6;
    g.beginPath(); g.arc(0, 0, wr, 0, TAU); g.stroke();
    g.lineWidth = 2.8;
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 4;
      g.beginPath(); g.moveTo(-Math.cos(a) * wr, -Math.sin(a) * wr);
      g.lineTo(Math.cos(a) * wr, Math.sin(a) * wr); g.stroke();
    }
    g.restore();
  }
  g.restore();
  if (aboard) lantern(g, x + Math.cos(heading) * 58, y + Math.sin(heading) * 58 - 26, t, 0.7);
}
