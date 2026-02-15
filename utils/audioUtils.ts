
/**
 * Wraps raw 16-bit PCM data in a standard WAV header.
 * Gemini TTS returns 24kHz Mono 16-bit PCM.
 */
export function encodeWAV(samples: Int16Array, sampleRate: number = 24000): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  /* RIFF identifier */
  writeString(view, 0, 'RIFF');
  /* file length */
  view.setUint32(4, 32 + samples.length * 2, true);
  /* RIFF type */
  writeString(view, 8, 'WAVE');
  /* format chunk identifier */
  writeString(view, 12, 'fmt ');
  /* format chunk length */
  view.setUint32(16, 16, true);
  /* sample format (raw) */
  view.setUint16(20, 1, true);
  /* channel count */
  view.setUint16(22, 1, true);
  /* sample rate */
  view.setUint32(24, sampleRate, true);
  /* byte rate (sample rate * block align) */
  view.setUint32(28, sampleRate * 2, true);
  /* block align (channel count * bytes per sample) */
  view.setUint16(32, 2, true);
  /* bits per sample */
  view.setUint16(34, 16, true);
  /* data chunk identifier */
  writeString(view, 36, 'data');
  /* data chunk length */
  view.setUint32(40, samples.length * 2, true);

  /* write the PCM samples */
  for (let i = 0; i < samples.length; i++) {
    view.setInt16(44 + i * 2, samples[i], true);
  }

  return new Blob([view], { type: 'audio/wav' });
}

/**
 * Encodes raw 16-bit PCM data into an MP3 file using lamejs.
 * Strictly handles global scope requirements for lamejs in ESM.
 */
export async function encodeMP3(samples: Int16Array, sampleRate: number = 24000, bitrate: number = 128): Promise<Blob> {
  const lamejsModule = await import('https://esm.sh/lamejs@1.2.1');
  const lamejs = lamejsModule.default || lamejsModule;

  // LAME internal fix: The library looks for these on the global window object
  // during construction of Mp3Encoder and its internal objects.
  if (typeof window !== 'undefined') {
    (window as any).MPEGMode = (window as any).MPEGMode || lamejs.MPEGMode;
    (window as any).Lame = (window as any).Lame || lamejs.Lame;
    (window as any).BitStream = (window as any).BitStream || lamejs.BitStream;
  }

  // Ensure internal objects are assigned properly if they are still missing
  // This is a common issue with lamejs in certain bundlers/loaders
  const encoder = new (lamejs.Mp3Encoder || (window as any).lamejs?.Mp3Encoder)(1, sampleRate, bitrate);
  const mp3Data: Uint8Array[] = [];
  
  const sampleBlockSize = 1152;
  for (let i = 0; i < samples.length; i += sampleBlockSize) {
    const sampleChunk = samples.subarray(i, i + sampleBlockSize);
    const mp3buf = encoder.encodeBuffer(sampleChunk);
    if (mp3buf.length > 0) {
      mp3Data.push(new Uint8Array(mp3buf));
    }
  }
  
  const mp3buf = encoder.flush();
  if (mp3buf.length > 0) {
    mp3Data.push(new Uint8Array(mp3buf));
  }
  
  return new Blob(mp3Data, { type: 'audio/mp3' });
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

export function decodeBase64ToPCM(base64: string): Int16Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Int16Array(bytes.buffer);
}
