export const isBitSet = (bitmap, index) => {
  if (bitmap === undefined) {
    return null;
  }
  return !!(bitmap & (1 << index));
};

export const isEqual = (varp, val) => {
  if (varp === undefined) {
    return null;
  }
  return varp === val;
};

export const base64ToUint8Array = (base64: string): Uint8Array => {
  const binaryString = Buffer.from(base64, 'base64').toString('binary');
  const len = binaryString.length;
  const bytes = new Uint8Array(len);

  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  return bytes;
};
