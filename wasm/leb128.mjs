export function encodeULEB128(value) {
  let v = value >>> 0;
  const bytes = [];
  do {
    let byte = v & 0x7f;
    v >>>= 7;
    if (v !== 0) byte |= 0x80;
    bytes.push(byte);
  } while (v !== 0);
  return bytes;
}

export function encodeSLEB128(value) {
  let v = value | 0;
  const bytes = [];
  let more = true;
  while (more) {
    let byte = v & 0x7f;
    v >>= 7;
    const signBit = (byte & 0x40) !== 0;
    if ((v === 0 && !signBit) || (v === -1 && signBit)) {
      more = false;
    } else {
      byte |= 0x80;
    }
    bytes.push(byte);
  }
  return bytes;
}

export function withVec(items) {
  return [...encodeULEB128(items.length), ...items.flat()];
}

export function section(id, payload) {
  return [id, ...encodeULEB128(payload.length), ...payload];
}
