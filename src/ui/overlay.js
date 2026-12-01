import { LOGO_SVG } from '../brand/tokens.js';
import { CAPTIONS, EMAILS, HEADLINES, LEDGER_ROWS } from '../timeline/script.js';

export function createOverlay(root) {
  root.innerHTML = `
    <div class="stage" id="stage">
      <div id="canvas-host" class="canvas-host"></div>

      <div class="vignette" aria-hidden="true"></div>
      <div class="grain" aria-hidden="true"></div>

      <div class="clock" id="clock" hidden>
        <span class="clock-label">NASDAQ</span>
        <span class="clock-time" id="clock-time">09:30:00</span>
      </div>

      <div class="headlines" id="headlines" aria-hidden="true"></div>
      <div class="emails" id="emails" aria-hidden="true"></div>
      <div class="ledger" id="ledger" hidden>
        <div class="ledger-card">
          <div class="ledger-head">
            <span>Closed trades P&amp;L</span>
            <span class="ledger-sub">Public ledger · newest first</span>
          </div>
          <table>
            <thead>
              <tr><th>#</th><th>Symbol</th><th>Exit date</th><th>P&amp;L %</th></tr>
            </thead>
            <tbody id="ledger-body"></tbody>
          </table>
        </div>
      </div>

      <div class="exchanges" id="exchanges" hidden>
        <span>NSE</span><span>NASDAQ</span><span>NYSE</span>
      </div>

      <div class="caption" id="caption" hidden>
        <p id="caption-text"></p>
      </div>

      <div class="close-block" id="close-block" hidden>
        <div class="brand-mark">${LOGO_SVG}</div>
        <p class="brand-name">Playbook</p>
        <p class="close-lines" id="close-lines"></p>
        <p class="close-cta" id="close-cta" hidden>Follow The Portfolio</p>
        <p class="close-url" id="close-url" hidden>play-book.org</p>
      </div>

      <div class="progress"><div class="progress-bar" id="progress-bar"></div></div>
    </div>

    <div class="gate" id="gate">
      <div class="gate-inner">
        <div class="gate-logo">${LOGO_SVG}</div>
        <h1>Everybody Wants The Outcome</h1>
        <p class="gate-sub">A Playbook film · ~2 minutes · sound on</p>
        <div class="gate-actions">
          <button type="button" class="gate-btn" id="play-btn">Play</button>
          <button type="button" class="gate-btn gate-btn-record" id="record-btn">Record &amp; Download</button>
        </div>
        <p class="gate-note">Record exports a 1920×1080 WebM (YouTube-ready). Keep the tab visible while recording.</p>
        <p class="gate-status" id="gate-status" hidden></p>
      </div>
    </div>

    <div class="rec-banner" id="rec-banner" hidden>
      <span class="rec-dot" aria-hidden="true"></span>
      <span id="rec-label">Recording</span>
      <span id="rec-time">0:00 / 2:00</span>
    </div>

    <div class="endcard" id="endcard" hidden>
      <div class="endcard-inner">
        <div class="gate-logo">${LOGO_SVG}</div>
        <p class="brand-name">Playbook</p>
        <p class="end-line">What we trade is what you see.</p>
        <a class="gate-btn" href="https://play-book.org/" target="_blank" rel="noopener">Follow the portfolio</a>
        <div class="gate-actions end-actions">
          <button type="button" class="gate-btn gate-btn-record" id="end-record-btn">Record &amp; Download</button>
          <button type="button" class="replay-btn" id="replay-btn">Replay</button>
        </div>
        <p class="gate-status" id="end-status" hidden></p>
      </div>
    </div>
  `;

  const els = {
    stage: root.querySelector('#stage'),
    host: root.querySelector('#canvas-host'),
    clock: root.querySelector('#clock'),
    clockTime: root.querySelector('#clock-time'),
    headlines: root.querySelector('#headlines'),
    emails: root.querySelector('#emails'),
    ledger: root.querySelector('#ledger'),
    ledgerBody: root.querySelector('#ledger-body'),
    exchanges: root.querySelector('#exchanges'),
    caption: root.querySelector('#caption'),
    captionText: root.querySelector('#caption-text'),
    closeBlock: root.querySelector('#close-block'),
    closeLines: root.querySelector('#close-lines'),
    closeCta: root.querySelector('#close-cta'),
    closeUrl: root.querySelector('#close-url'),
    progress: root.querySelector('#progress-bar'),
    gate: root.querySelector('#gate'),
    playBtn: root.querySelector('#play-btn'),
    recordBtn: root.querySelector('#record-btn'),
    gateStatus: root.querySelector('#gate-status'),
    recBanner: root.querySelector('#rec-banner'),
    recLabel: root.querySelector('#rec-label'),
    recTime: root.querySelector('#rec-time'),
    endcard: root.querySelector('#endcard'),
    endRecordBtn: root.querySelector('#end-record-btn'),
    endStatus: root.querySelector('#end-status'),
    replayBtn: root.querySelector('#replay-btn'),
  };

  // Prefill ledger
  els.ledgerBody.innerHTML = LEDGER_ROWS.map(
    (row, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${row.symbol} <span class="ex">${row.exchange}</span></td>
      <td>${row.date}</td>
      <td class="${row.pnl >= 0 ? 'up' : 'down'}">${row.pnl >= 0 ? '+' : ''}${row.pnl.toFixed(2)}%</td>
    </tr>`
  ).join('');

  // Prefill email cards
  els.emails.innerHTML = EMAILS.map(
    (e, i) => `
    <article class="email-card" data-email="${i}" hidden style="--ox:${e.offset.x}%; --oy:${e.offset.y}%">
      <header>
        <div class="email-brand">
          <span class="email-mark">${LOGO_SVG}</span>
          <span>Playbook</span>
        </div>
        <span class="email-title">${e.title}</span>
      </header>
      <p class="email-subject">${e.subject}</p>
      <div class="email-body">
        <h3>${e.symbol}</h3>
        <p class="email-name">${e.name}</p>
        <div class="email-box" style="--accent:${e.accent}">
          <p class="email-label">${e.label}</p>
          <p class="email-value">${e.value}</p>
          <span class="email-status">STATUS: ${e.status}</span>
        </div>
        <p class="email-time">${e.time}</p>
      </div>
    </article>`
  ).join('');

  let lastCaption = '';
  let lastHeadlineKey = '';

  function sync(t) {
    els.progress.style.width = `${Math.min(100, (t / 120) * 100)}%`;

    // Clock 0–11
    if (t >= 3.5 && t < 11) {
      els.clock.hidden = false;
      const sec = Math.min(59, Math.floor((t - 3.5) * 2.2));
      els.clockTime.textContent = `09:30:${String(sec).padStart(2, '0')}`;
    } else {
      els.clock.hidden = true;
    }

    // Captions
    const cap = CAPTIONS.find((c) => t >= c.at && t < c.until);
    if (cap) {
      els.caption.hidden = false;
      if (cap.text !== lastCaption) {
        lastCaption = cap.text;
        els.captionText.textContent = cap.text;
        els.caption.classList.remove('in');
        void els.caption.offsetWidth;
        els.caption.classList.add('in');
      }
    } else {
      els.caption.hidden = true;
      lastCaption = '';
    }

    // Headlines
    const activeHeads = HEADLINES.filter((h) => t >= h.at && t < h.until);
    const key = activeHeads.map((h) => h.text).join('|');
    if (key !== lastHeadlineKey) {
      lastHeadlineKey = key;
      els.headlines.innerHTML = activeHeads
        .map(
          (h, i) =>
            `<span class="headline" style="--i:${i}; --rx:${(Math.random() * 40 - 20).toFixed(1)}%; --ry:${(Math.random() * 50 - 10).toFixed(1)}%">${h.text}</span>`
        )
        .join('');
    }

    // Emails
    EMAILS.forEach((e, i) => {
      const card = els.emails.querySelector(`[data-email="${i}"]`);
      if (!card) return;
      const on = t >= e.at && t < e.until;
      card.hidden = !on;
      card.classList.toggle('show', on);
    });

    // Ledger + exchanges
    const showLedger = t >= 91 && t < 106;
    els.ledger.hidden = !showLedger;
    els.exchanges.hidden = !(t >= 97 && t < 106);
    els.ledger.classList.toggle('show', showLedger);

    // Close
    const showClose = t >= 106 && t < 119.5;
    els.closeBlock.hidden = !showClose;
    if (showClose) {
      if (t < 110) {
        els.closeLines.textContent = '';
      } else if (t < 113.5) {
        els.closeLines.innerHTML = 'Every Trade.<br>Every Decision.<br>Every Result.';
      } else {
        els.closeLines.innerHTML = 'Every Trade.<br>Every Decision.<br>Every Result.';
      }
      els.closeCta.hidden = !(t >= 113.5);
      els.closeUrl.hidden = !(t >= 116);
    }
  }

  return { els, sync };
}
