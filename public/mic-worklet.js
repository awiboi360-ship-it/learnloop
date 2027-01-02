// Turns microphone audio into 16 kHz 16-bit chunks of about a tenth of a second.
class Mic extends AudioWorkletProcessor {
  constructor() { super(); this.samples = []; this.at = 0; }
  process(inputs) {
    const input = inputs[0]?.[0];
    if (!input) return true;
    const step = sampleRate / 16000;
    for (; this.at < input.length; this.at += step) {
      const value = Math.max(-1, Math.min(1, input[Math.floor(this.at)]));
      this.samples.push(value * 32767);
    }
    this.at -= input.length;
    if (this.samples.length >= 1600) {
      const chunk = Int16Array.from(this.samples.splice(0));
      this.port.postMessage(chunk.buffer, [chunk.buffer]);
    }
    return true;
  }
}
registerProcessor("mic", Mic);
