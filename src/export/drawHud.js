import { CAPTIONS, EMAILS, HEADLINES, LEDGER_ROWS } from '../timeline/script.js';

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCandleLogo(ctx, cx, cy, size) {
  const h = size;
  const bodyW = h * 0.38;
  const bodyH = h * 0.72;
  const wickW = Math.max(2, size * 0.04);
  ctx.strokeStyle = '#c7cdd6';
  ctx.fillStyle = '#000';
  ctx.lineWidth = wickW;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy - h / 2);
  ctx.lineTo(cx, cy + h / 2);
  ctx.stroke();
  roundRect(ctx, cx - bodyW / 2, cy - bodyH / 2, bodyW, bodyH, bodyW * 0.14);
  ctx.fill();
  ctx.strokeStyle = '#c7cdd6';
  ctx.lineWidth = Math.max(2, size * 0.035);
  ctx.stroke();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Draw HTML-equivalent HUD onto the recording composite (1920×1080).
 */
export function drawHud(ctx, t, w, h) {
  // Vignette
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, h * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.65)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, h * 0.72, w, h * 0.28);

  // Clock
  if (t >= 3.5 && t < 11) {
    const sec = Math.min(59, Math.floor((t - 3.5) * 2.2));
    ctx.textAlign = 'center';
    ctx.fillStyle = '#a0a0a0';
    ctx.font = '500 18px system-ui, sans-serif';
    ctx.letterSpacing = '6px';
    ctx.fillText('NASDAQ', w / 2, h * 0.12);
    ctx.fillStyle = '#fff';
    ctx.font = '500 64px system-ui, sans-serif';
    ctx.fillText(`09:30:${String(sec).padStart(2, '0')}`, w / 2, h * 0.2);
  }

  // Headlines
  const heads = HEADLINES.filter((item) => t >= item.at && t < item.until);
  heads.forEach((item, i) => {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = '600 42px system-ui, sans-serif';
    const y = h * 0.32 + i * 58;
    ctx.fillText(item.text, w / 2 + (i % 2 === 0 ? -40 : 60), y);
    ctx.restore();
  });

  // Emails
  EMAILS.forEach((email, index) => {
    if (t < email.at || t >= email.until) return;
    const cardW = 380;
    const cardH = 300;
    const x = w / 2 - cardW / 2 + (email.offset.x / 100) * w * 0.35 + index * 18;
    const y = h * 0.28 + (email.offset.y / 100) * h * 0.2 + index * 12;
    ctx.save();
    ctx.globalAlpha = 0.96;
    roundRect(ctx, x, y, cardW, cardH, 16);
    ctx.fillStyle = '#121212';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1;
    ctx.stroke();

    drawCandleLogo(ctx, x + 28, y + 28, 22);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText('Playbook', x + 48, y + 34);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#a0a0a0';
    ctx.font = '400 12px system-ui, sans-serif';
    ctx.fillText(email.title, x + cardW - 18, y + 34);

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '400 12px system-ui, sans-serif';
    ctx.fillText(email.subject, x + 18, y + 62);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = '700 28px system-ui, sans-serif';
    ctx.fillText(email.symbol, x + cardW / 2, y + 100);
    ctx.fillStyle = '#888';
    ctx.font = '400 13px system-ui, sans-serif';
    ctx.fillText(email.name, x + cardW / 2, y + 122);

    roundRect(ctx, x + 24, y + 140, cardW - 48, 100, 12);
    ctx.fillStyle = '#222';
    ctx.fill();
    ctx.strokeStyle = '#333';
    ctx.stroke();

    ctx.fillStyle = '#666';
    ctx.font = '500 11px system-ui, sans-serif';
    ctx.fillText(email.label.toUpperCase(), x + cardW / 2, y + 168);
    ctx.fillStyle = email.accent;
    ctx.font = '700 36px system-ui, sans-serif';
    ctx.fillText(email.value, x + cardW / 2, y + 208);

    const statusW = 120;
    roundRect(ctx, x + cardW / 2 - statusW / 2, y + 220, statusW, 22, 6);
    ctx.fillStyle = `${email.accent}22`;
    ctx.fill();
    ctx.fillStyle = email.accent;
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.fillText(`STATUS: ${email.status}`, x + cardW / 2, y + 235);

    ctx.fillStyle = '#555';
    ctx.font = '400 11px system-ui, sans-serif';
    ctx.fillText(email.time, x + cardW / 2, y + 280);
    ctx.restore();
  });

  // Ledger
  if (t >= 91 && t < 106) {
    const cardW = 720;
    const cardH = 420;
    const x = (w - cardW) / 2;
    const y = (h - cardH) / 2 - 20;
    roundRect(ctx, x, y, cardW, cardH, 20);
    ctx.fillStyle = '#121212';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff';
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText('Closed trades P&L', x + 28, y + 40);
    ctx.fillStyle = '#a0a0a0';
    ctx.font = '400 13px system-ui, sans-serif';
    ctx.fillText('Public ledger · newest first', x + 28, y + 62);

    ctx.fillStyle = '#a0a0a0';
    ctx.font = '500 12px system-ui, sans-serif';
    const cols = [x + 28, x + 70, x + 280, x + 520];
    ctx.fillText('#', cols[0], y + 100);
    ctx.fillText('Symbol', cols[1], y + 100);
    ctx.fillText('Exit date', cols[2], y + 100);
    ctx.fillText('P&L %', cols[3], y + 100);

    LEDGER_ROWS.forEach((row, i) => {
      const yy = y + 130 + i * 42;
      ctx.fillStyle = '#fff';
      ctx.font = '400 15px system-ui, sans-serif';
      ctx.fillText(String(i + 1), cols[0], yy);
      ctx.fillText(row.symbol, cols[1], yy);
      ctx.fillStyle = '#a0a0a0';
      ctx.font = '400 12px system-ui, sans-serif';
      ctx.fillText(row.exchange, cols[1] + ctx.measureText(row.symbol).width + 10, yy);
      ctx.fillStyle = '#fff';
      ctx.font = '400 15px system-ui, sans-serif';
      ctx.fillText(row.date, cols[2], yy);
      ctx.fillStyle = row.pnl >= 0 ? '#4ade80' : '#f87171';
      ctx.font = '600 15px system-ui, sans-serif';
      ctx.fillText(`${row.pnl >= 0 ? '+' : ''}${row.pnl.toFixed(2)}%`, cols[3], yy);
    });
  }

  if (t >= 97 && t < 106) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '500 16px system-ui, sans-serif';
    ctx.fillText('NSE     NASDAQ     NYSE', w / 2, h * 0.1);
  }

  // Captions
  const cap = CAPTIONS.find((c) => t >= c.at && t < c.until);
  if (cap) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '400 34px system-ui, sans-serif';
    const lines = wrapText(ctx, cap.text, w * 0.72);
    const baseY = h * 0.86 - ((lines.length - 1) * 42) / 2;
    lines.forEach((line, i) => ctx.fillText(line, w / 2, baseY + i * 42));
  }

  // Close
  if (t >= 106 && t < 119.5) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    drawCandleLogo(ctx, w / 2, h * 0.34, 72);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = '700 42px system-ui, sans-serif';
    ctx.fillText('Playbook', w / 2, h * 0.46);

    if (t >= 110) {
      ctx.fillStyle = '#a0a0a0';
      ctx.font = '400 28px system-ui, sans-serif';
      ['Every Trade.', 'Every Decision.', 'Every Result.'].forEach((line, i) => {
        ctx.fillText(line, w / 2, h * 0.56 + i * 40);
      });
    }
    if (t >= 113.5) {
      ctx.fillStyle = '#fff';
      ctx.font = '500 18px system-ui, sans-serif';
      ctx.fillText('FOLLOW THE PORTFOLIO', w / 2, h * 0.74);
    }
    if (t >= 116) {
      ctx.fillStyle = '#00f2fe';
      ctx.font = '400 20px system-ui, sans-serif';
      ctx.fillText('play-book.org', w / 2, h * 0.8);
    }
  }

  // Progress bar
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(0, h - 3, w, 3);
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, 'rgba(199,205,214,0.5)');
  grad.addColorStop(1, '#00f2fe');
  ctx.fillStyle = grad;
  ctx.fillRect(0, h - 3, w * Math.min(1, t / 120), 3);
}
