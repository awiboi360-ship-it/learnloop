// Live voice tutoring: microphone to Gemini Live and spoken answers back.
const SOCKET = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContentConstrained";

function toBase64(buffer) {
  let text = "";
  for (const byte of new Uint8Array(buffer)) text += String.fromCharCode(byte);
  return btoa(text);
}
function toSamples(base64) {
  const bytes = Uint8Array.from(atob(base64), letter => letter.charCodeAt(0));
  const ints = new Int16Array(bytes.buffer, 0, bytes.length >> 1);
  return Float32Array.from(ints, value => value / 32768);
}

// getSession() asks our server for a token. onState, onText and onTurn report back to the page.
export function createVoice({ getSession, onState, onText, onTurn }) {
  let call = null;

  function stop(message = "") {
    const ending = call;
    if (!ending) return;
    call = null;
    finishTurn(ending);
    ending.stream?.getTracks().forEach(track => track.stop());
    ending.socket?.close();
    ending.input?.close();
    ending.output?.close();
    onState("off", message);
  }

  function finishTurn(current) {
    if (current.heard || current.said) onTurn(current.heard.trim(), current.said.trim());
    current.heard = current.said = "";
  }

  function silence(current) {
    for (const source of current.playing) source.stop();
    current.playing.clear();
    current.nextAt = 0;
  }

  function play(current, base64) {
    const samples = toSamples(base64);
    if (!samples.length) return;
    const buffer = current.output.createBuffer(1, samples.length, 24000);
    buffer.copyToChannel(samples, 0);
    const source = current.output.createBufferSource();
    source.buffer = buffer;
    source.connect(current.output.destination);
    current.nextAt = Math.max(current.nextAt, current.output.currentTime + 0.05);
    source.start(current.nextAt);
    current.nextAt += buffer.duration;
    current.playing.add(source);
    source.onended = () => current.playing.delete(source);
  }

  async function listen(current) {
    await current.input.audioWorklet.addModule("/mic-worklet.js");
    if (call !== current) return;
    const mic = new AudioWorkletNode(current.input, "mic");
    mic.port.onmessage = event => {
      if (call === current && current.socket.readyState === WebSocket.OPEN) {
        current.socket.send(JSON.stringify({ realtimeInput: { audio: { data: toBase64(event.data), mimeType: "audio/pcm;rate=16000" } } }));
      }
    };
    current.input.createMediaStreamSource(current.stream).connect(mic);
    mic.connect(current.input.destination);   // keeps the node running; it outputs silence
    onState("on", "Listening. Just start talking");
  }

  function receive(current, message) {
    if (message.setupComplete) return listen(current).catch(() => stop("The microphone couldn't start."));
    const content = message.serverContent;
    if (!content) return;
    if (content.interrupted) { silence(current); finishTurn(current); }
    if (content.inputTranscription?.text) {
      if (current.said) finishTurn(current);
      current.heard += content.inputTranscription.text;
      onText("you", current.heard);
    }
    if (content.outputTranscription?.text) {
      current.said += content.outputTranscription.text;
      onText("tutor", current.said);
    }
    for (const part of content.modelTurn?.parts || []) if (part.inlineData?.data) play(current, part.inlineData.data);
    if (content.turnComplete) finishTurn(current);
  }

  async function start() {
    if (call) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) {
      return onState("off", "This browser doesn't support voice. Try a current Chrome, Edge or Safari.");
    }
    const current = call = { heard: "", said: "", playing: new Set(), nextAt: 0 };
    onState("connecting", "Connecting…");
    try {
      // Created during the click, so browsers allow sound.
      current.input = new AudioContext();
      current.output = new AudioContext();
      try { current.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } }); }
      catch { return stop("Allow microphone access to use voice."); }
      if (call !== current) return current.stream.getTracks().forEach(track => track.stop());
      const { token, model } = await getSession();
      if (call !== current) return;
      const socket = current.socket = new WebSocket(SOCKET + "?access_token=" + encodeURIComponent(token));
      socket.onopen = () => socket.send(JSON.stringify({ setup: { model } }));
      socket.onmessage = async event => {
        const text = typeof event.data === "string" ? event.data : await event.data.text();
        if (call === current) receive(current, JSON.parse(text));
      };
      socket.onclose = event => {
        if (call !== current) return;
        console.warn("Voice closed", event.code, event.reason);
        stop(/quota|exhaust/i.test(event.reason) ? "The free voice limit is used up for now." : "The voice session ended. Press Talk to start again.");
      };
    } catch (error) {
      if (call === current) stop(error.message || "Voice couldn't start.");
    }
  }

  return { start, stop, get active() { return !!call; } };
}
