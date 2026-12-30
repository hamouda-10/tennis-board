/**
 * Lightweight client-side ISO-BMFF (MP4) parser that reads the moov box of an
 * all-intra H.264 MP4 stream so WebCodecs VideoDecoder receives the exact
 * avcC description and sample byte offsets for frame-accurate scrubbing.
 */
export interface ParsedMp4Index {
  width: number;
  height: number;
  codec: string;
  description: Uint8Array;
  fps: number;
  offsets: number[];
  timescale: number;
}

function readUint32(view: DataView, offset: number): number {
  return view.getUint32(offset, false);
}

function readType(bytes: Uint8Array, offset: number): string {
  return String.fromCharCode(
    bytes[offset],
    bytes[offset + 1],
    bytes[offset + 2],
    bytes[offset + 3]
  );
}

function findBoxes(
  bytes: Uint8Array,
  view: DataView,
  start: number,
  end: number,
  target: string
): Array<{ start: number; dataStart: number; end: number }> {
  const found: Array<{ start: number; dataStart: number; end: number }> = [];
  let pos = start;
  while (pos + 8 <= end) {
    let size = readUint32(view, pos);
    const type = readType(bytes, pos + 4);
    let headerSize = 8;
    if (size === 1) {
      if (pos + 16 > end) break;
      const hi = readUint32(view, pos + 8);
      const lo = readUint32(view, pos + 12);
      size = hi * 0x100000000 + lo;
      headerSize = 16;
    } else if (size === 0) {
      size = end - pos;
    }
    if (size < headerSize || pos + size > end) break;
    if (type === target) {
      found.push({ start: pos, dataStart: pos + headerSize, end: pos + size });
    }
    pos += size;
  }
  return found;
}

export function parseMp4Index(buffer: ArrayBuffer): ParsedMp4Index | null {
  try {
    const bytes = new Uint8Array(buffer);
    const view = new DataView(buffer);
    const len = bytes.length;

    const moovs = findBoxes(bytes, view, 0, len, 'moov');
    if (!moovs.length) return null;
    const moov = moovs[0];

    const traks = findBoxes(bytes, view, moov.dataStart, moov.end, 'trak');
    for (const trak of traks) {
      const mdias = findBoxes(bytes, view, trak.dataStart, trak.end, 'mdia');
      if (!mdias.length) continue;
      const mdia = mdias[0];

      const hdlrs = findBoxes(bytes, view, mdia.dataStart, mdia.end, 'hdlr');
      if (!hdlrs.length) continue;
      const handlerType = readType(bytes, hdlrs[0].dataStart + 8);
      if (handlerType !== 'vide') continue;

      const mdhds = findBoxes(bytes, view, mdia.dataStart, mdia.end, 'mdhd');
      let timescale = 24000;
      let duration = 0;
      if (mdhds.length) {
        const mdhd = mdhds[0];
        const ver = bytes[mdhd.dataStart];
        if (ver === 1) {
          timescale = readUint32(view, mdhd.dataStart + 20);
          const hi = readUint32(view, mdhd.dataStart + 24);
          const lo = readUint32(view, mdhd.dataStart + 28);
          duration = hi * 0x100000000 + lo;
        } else {
          timescale = readUint32(view, mdhd.dataStart + 12);
          duration = readUint32(view, mdhd.dataStart + 16);
        }
      }

      const minfs = findBoxes(bytes, view, mdia.dataStart, mdia.end, 'minf');
      if (!minfs.length) continue;
      const stbls = findBoxes(bytes, view, minfs[0].dataStart, minfs[0].end, 'stbl');
      if (!stbls.length) continue;
      const stbl = stbls[0];

      const stsds = findBoxes(bytes, view, stbl.dataStart, stbl.end, 'stsd');
      if (!stsds.length) continue;
      const stsdData = stsds[0].dataStart + 8; // skip version/flags + entry_count
      const avc1s = findBoxes(bytes, view, stsdData, stsds[0].end, 'avc1');
      if (!avc1s.length) continue;
      const avc1 = avc1s[0];
      const width = view.getUint16(avc1.dataStart + 24, false);
      const height = view.getUint16(avc1.dataStart + 26, false);

      const avcCs = findBoxes(bytes, view, avc1.dataStart + 78, avc1.end, 'avcC');
      if (!avcCs.length) continue;
      const avcC = avcCs[0];
      const description = bytes.slice(avcC.dataStart, avcC.end);
      if (description.length < 4) return null;
      const profileHex = description[1].toString(16).padStart(2, '0');
      const compatHex = description[2].toString(16).padStart(2, '0');
      const levelHex = description[3].toString(16).padStart(2, '0');
      const codec = `avc1.${profileHex}${compatHex}${levelHex}`;

      const stszs = findBoxes(bytes, view, stbl.dataStart, stbl.end, 'stsz');
      const stcos = findBoxes(bytes, view, stbl.dataStart, stbl.end, 'stco');
      const co64s = findBoxes(bytes, view, stbl.dataStart, stbl.end, 'co64');
      const stscs = findBoxes(bytes, view, stbl.dataStart, stbl.end, 'stsc');
      if (!stszs.length || (!stcos.length && !co64s.length) || !stscs.length) continue;

      const stsz = stszs[0];
      const defaultSize = readUint32(view, stsz.dataStart + 4);
      const sampleCount = readUint32(view, stsz.dataStart + 8);
      const sizes: number[] = [];
      for (let i = 0; i < sampleCount; i++) {
        sizes.push(defaultSize || readUint32(view, stsz.dataStart + 12 + i * 4));
      }

      const chunkOffsets: number[] = [];
      if (stcos.length) {
        const count = readUint32(view, stcos[0].dataStart + 4);
        for (let i = 0; i < count; i++) {
          chunkOffsets.push(readUint32(view, stcos[0].dataStart + 8 + i * 4));
        }
      } else if (co64s.length) {
        const count = readUint32(view, co64s[0].dataStart + 4);
        for (let i = 0; i < count; i++) {
          const hi = readUint32(view, co64s[0].dataStart + 8 + i * 8);
          const lo = readUint32(view, co64s[0].dataStart + 12 + i * 8);
          chunkOffsets.push(hi * 0x100000000 + lo);
        }
      }

      const stscCount = readUint32(view, stscs[0].dataStart + 4);
      const stscEntries: Array<{ firstChunk: number; samplesPerChunk: number }> = [];
      for (let i = 0; i < stscCount; i++) {
        stscEntries.push({
          firstChunk: readUint32(view, stscs[0].dataStart + 8 + i * 12),
          samplesPerChunk: readUint32(view, stscs[0].dataStart + 12 + i * 12),
        });
      }

      const offsets: number[] = [];
      let sampleIdx = 0;
      for (let c = 0; c < chunkOffsets.length; c++) {
        const chunkNum = c + 1;
        let spc = 1;
        for (let e = 0; e < stscEntries.length; e++) {
          if (chunkNum >= stscEntries[e].firstChunk) {
            spc = stscEntries[e].samplesPerChunk;
          }
        }
        let cursor = chunkOffsets[c];
        for (let s = 0; s < spc && sampleIdx < sampleCount; s++) {
          offsets.push(cursor);
          cursor += sizes[sampleIdx];
          sampleIdx++;
        }
      }
      if (offsets.length === sampleCount && sampleCount > 0) {
        offsets.push(offsets[sampleCount - 1] + sizes[sampleCount - 1]);
      }

      const fps = duration > 0 ? Math.round((sampleCount * timescale) / duration) : 24;
      return { width, height, codec, description, fps: fps || 24, offsets, timescale };
    }
    return null;
  } catch {
    return null;
  }
}
