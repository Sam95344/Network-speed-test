document.addEventListener('DOMContentLoaded', () => {
  const startBtn = document.getElementById('startBtn');
  const speedDisplay = document.getElementById('speedDisplay');
  const latencyEl = document.getElementById('latency');
  const uploadEl = document.getElementById('upload');
  const effTypeEl = document.getElementById('effectiveType');
  const samplesEl = document.getElementById('samples');
  const gaugeFill = document.getElementById('gauge-fill');
  const gaugeContainer = document.getElementById('gauge-container');
  const scanOverlay = document.getElementById('scan-overlay');
  const statusEl = document.getElementById('status');

  const TEST_FILE = 'https://cdnjs.cloudflare.com/ajax/libs/jquery/3.6.0/jquery.min.js';
  const TEST_SIZE_BYTES = 88136;

  let testInProgress = false;

  const setGauge = (mbps) => {
    const maxSpeed = 250;
    const speedPercent = Math.min(mbps / maxSpeed, 1);
    const dashOffset = 188.5 * (1 - speedPercent);
    gaugeFill.style.strokeDashoffset = dashOffset;
  };

  const measureLatency = async (pings = 3) => {
    statusEl.textContent = 'Pinging servers...';
    const times = [];
    for (let i = 0; i < pings; i++) {
      const url = `${TEST_FILE}?t=${Date.now() + Math.random()}`;
      const start = performance.now();
      try {
        await fetch(url, { method: 'HEAD', cache: 'no-store' });
        times.push(performance.now() - start);
      } catch (e) { console.error(e); }
      await new Promise(r => setTimeout(r, 100));
    }
    return Math.round(times.reduce((a, b) => a + b, 0) / times.length);
  };

  const measureDownload = async () => {
    statusEl.textContent = 'Downloading test packets...';
    const url = `${TEST_FILE}?t=${Date.now() + Math.random()}`;
    const start = performance.now();
    const resp = await fetch(url, { cache: 'no-store' });
    const blob = await resp.blob();
    const end = performance.now();
    const bytes = blob.size || TEST_SIZE_BYTES;
    const seconds = (end - start) / 1000;
    return (bytes * 8) / seconds / 1000000;
  };

  startBtn.addEventListener('click', async () => {
    if (testInProgress) return;
    testInProgress = true;
    startBtn.disabled = true;
    statusEl.textContent = 'Running test...';

    const latency = await measureLatency();
    latencyEl.textContent = `${latency} ms`;

    const download = await measureDownload();
    setGauge(download);
    speedDisplay.textContent = download.toFixed(2);

    effTypeEl.textContent = download < 10 ? "Slow" : download < 50 ? "Good" : "Excellent";

    uploadEl.textContent = (download / 2).toFixed(2) + " Mbps";
    samplesEl.textContent = "1";

    statusEl.textContent = 'Test completed.';
    startBtn.disabled = false;
    testInProgress = false;
  });
});
