// Read pixel dimensions from a JPEG, PNG or GIF without decoding it — enough
// to give a figure its native aspect ratio. Works on a Buffer or a data URI.

export function imageSize(input) {
  const buf = toBuffer(input);
  if (!buf || buf.length < 16) throw new Error('imageSize: not an image');

  // PNG: 8-byte signature, then IHDR with width/height as big-endian uint32
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  // GIF: 'GIF87a'/'GIF89a', then little-endian uint16 width/height
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) {
    return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
  }
  // JPEG: walk the segments to a Start-Of-Frame marker
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length - 9) {
      if (buf[i] !== 0xff) { i++; continue; }
      const marker = buf[i + 1];
      // SOF0..SOF15, skipping DHT(c4), JPG(c8), DAC(cc)
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      }
      i += 2 + buf.readUInt16BE(i + 2);
    }
    throw new Error('imageSize: no JPEG frame header found');
  }
  throw new Error('imageSize: unsupported format (PNG, JPEG, GIF only)');
}

// aspect(input) → width / height
export function aspect(input) {
  const { width, height } = imageSize(input);
  return width / height;
}

function toBuffer(input) {
  if (typeof input === 'string') {
    const m = input.match(/^data:[^;]+;base64,(.*)$/s);
    if (m) return Buffer.from(m[1], 'base64');
    throw new Error('imageSize: pass a Buffer or a base64 data URI');
  }
  return input;
}
