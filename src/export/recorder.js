import { DURATION } from '../brand/tokens.js';
import { drawHud } from './drawHud.js';

const WIDTH = 1920;
const HEIGHT = 1080;
const FPS = 30;

function pickMimeType() {
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9',
    'video/webm',
  ];
  return candidates.find((type) => window.MediaRecorder?.isTypeSupported?.(type)) || '';
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/**
 * Records a 1920×1080 WebM of the ad (WebGL + HUD + Tone audio).
 */
export function createRecorder({ world, score, onProgress, onStatus }) {
  const composite = document.createElement('canvas');
  composite.width = WIDTH;
  composite.height = HEIGHT;
  composite.setAttribute('aria-hidden', 'true');
  composite.style.cssText =
    'position:fixed;left:-99999px;top:0;width:1920px;height:1080px;opacity:0;pointer-events:none;';
  document.body.appendChild(composite);
  const ctx = composite.getContext('2d', { alpha: false });

  let recorder = null;
  let chunks = [];
  let active = false;

  function paint(t) {
    const gl = world.getCanvas();
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    // Cover-fit the GL canvas into 16:9
    const srcW = gl.width;
    const srcH = gl.height;
    const srcAspect = srcW / srcH;
    const dstAspect = WIDTH / HEIGHT;
    let dw = WIDTH;
    let dh = HEIGHT;
    let dx = 0;
    let dy = 0;
    if (srcAspect > dstAspect) {
      dh = WIDTH / srcAspect;
      dy = (HEIGHT - dh) / 2;
    } else {
      dw = HEIGHT * srcAspect;
      dx = (WIDTH - dw) / 2;
    }
    ctx.drawImage(gl, dx, dy, dw, dh);
    drawHud(ctx, t, WIDTH, HEIGHT);
  }

  async function startRecording() {
    if (!window.MediaRecorder) {
      throw new Error('MediaRecorder is not supported in this browser. Use Chrome or Edge.');
    }
    const mimeType = pickMimeType();
    if (!mimeType) {
      throw new Error('No supported WebM encoder found. Use Chrome or Edge.');
    }

    world.setExportSize(WIDTH, HEIGHT);
    // Warm one frame at export resolution
    world.update(0, 0.016);
    paint(0);

    const videoStream = composite.captureStream(FPS);
    const audioStream = score.getAudioStream();
    const mixed = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...audioStream.getAudioTracks(),
    ]);

    chunks = [];
    recorder = new MediaRecorder(mixed, {
      mimeType,
      videoBitsPerSecond: 8_000_000,
      audioBitsPerSecond: 192_000,
    });

    recorder.ondataavailable = (event) => {
      if (event.data?.size) chunks.push(event.data);
    };

    const stopped = new Promise((resolve, reject) => {
      recorder.onstop = () => resolve();
      recorder.onerror = (event) => reject(event.error || new Error('Recording failed'));
    });

    active = true;
    recorder.start(1000);
    onStatus?.('Recording… keep this tab visible');

    return {
      paint,
      async finish() {
        if (!active) return null;
        active = false;
        if (recorder.state !== 'inactive') recorder.stop();
        await stopped;
        videoStream.getTracks().forEach((track) => track.stop());
        world.clearExportSize();
        world.resize();

        const blob = new Blob(chunks, { type: mimeType });
        const filename = 'playbook-everybody-wants-the-outcome.webm';
        downloadBlob(blob, filename);
        onStatus?.('Download started');
        onProgress?.(DURATION);
        return blob;
      },
      get active() {
        return active;
      },
    };
  }

  return { startRecording, WIDTH, HEIGHT, FPS };
}
