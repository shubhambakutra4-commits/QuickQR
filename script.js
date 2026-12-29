const $ = id => document.getElementById(id);
const canvas = $('canvas'), ctx = canvas.getContext('2d');

// Support Hindi, emoji and other non-English text
qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];

function draw(target, size) {
  const text = $('text').value.trim();
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const count = qr.getModuleCount();
  const cell = Math.floor(size / (count + 8)); // 4-module quiet zone
  const offset = Math.floor((size - cell * count) / 2);
  target.width = target.height = size;
  const c = target.getContext('2d');
  c.fillStyle = $('bg').value;
  c.fillRect(0, 0, size, size);
  c.fillStyle = $('fg').value;
  for (let r = 0; r < count; r++)
    for (let col = 0; col < count; col++)
      if (qr.isDark(r, col)) c.fillRect(offset + col * cell, offset + r * cell, cell, cell);
}

function brightness(hex) {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255);
}

function update() {
  $('download').disabled = true;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!$('text').value.trim()) {
    $('status').textContent = 'Type text or paste a link to create a QR code.';
    return;
  }
  try {
    draw(canvas, 640);
    $('download').disabled = false;
    $('status').textContent = brightness($('bg').value) - brightness($('fg').value) < 100
      ? 'Hard to scan: use a dark code on a light background.' : 'QR code ready.';
  } catch (e) {
    $('status').textContent = 'Text is too long. Shorten it and try again.';
  }
}

['text', 'fg', 'bg'].forEach(id => $(id).addEventListener('input', update));

$('download').addEventListener('click', () => {
  const out = document.createElement('canvas');
  draw(out, Number($('size').value));
  const link = document.createElement('a');
  link.download = 'qr-code.png';
  link.href = out.toDataURL('image/png');
  link.click();
});

update();
