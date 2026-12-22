// This module doubles as its own worker. Only the worker loads MediaPipe, and
// only after the visitor has turned on the camera and granted permission.
// It comes from this site, not from Google or jsDelivr, which can't be reached from everywhere (mainland China, the
// owner's RedNote readers, 2026-12-22). Each file is gzipped and under 4.5 MB (starlight-hand-model/CREDITS.txt).
// Worked out when asked: a playable tree runs from a file with no address of its own, where new URL() throws.
const handModel = name => new URL("./starlight-hand-model/", import.meta.url).href + name;
const POSES = {Open_Palm: "palm", Closed_Fist: "fist", Pointing_Up: "point", Victory: "victory"};
const clamp = n => Math.max(0, Math.min(1, n));

export function gesture(result) {   // exported so a browser test can feed it a hand
  const tip = result.landmarks[0]?.[8];
  if (!tip) return ["none", 0.5, 0.5];
  const top = result.gestures[0]?.[0];
  let kind = top?.score >= 0.5 ? POSES[top.categoryName] : undefined;

  // A pinch isn't one of the built-in poses. Compare the distance between
  // thumb and index tips to the size of this hand, excluding a curled fist.
  const hand = result.worldLandmarks[0];
  function distance(i, j) {
    const a = hand[i], b = hand[j];
    return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  }
  // The classifier sometimes returns None for the back of a fist. A folded
  // fingertip is closer to the wrist than its middle joint.
  const folded = i => distance(0, i) < distance(0, i - 2);
  if (!kind && [8, 12, 16, 20].every(folded)) kind = "fist";
  // A V the classifier half-misreads (no pose, or pointing): two fingers out, the other two folded.
  if ((!kind || kind === "point") && !folded(8) && !folded(12) && folded(16) && folded(20)) kind = "victory";
  if (kind !== "fist" && distance(4, 8) < 0.36 * distance(5, 17) && distance(0, 8) > distance(0, 5)) {
    kind = "pinch";
  }
  // The hand's 21 joints, x and y from 0 to 1, mirrored as the preview is: the page draws them over the video.
  const joints = result.landmarks[0].flatMap(p => [clamp(1 - p.x), clamp(p.y)]);
  return [kind || "none", clamp(1 - tip.x), clamp(tip.y), joints];
}

// Fetch a gzipped file, in one part or more, and unzip it, telling the page how much of the 10 MB has come.
const HAND_BYTES = 9594943;   // wasm.bin and both model parts
let come = 0, told = -1;
async function unzip(...parts) {
  const blobs = await Promise.all(parts.map(async name => {
    const answer = await fetch(handModel(name));
    if (!answer.ok) throw new Error(`${name}: ${answer.status}`);
    const chunks = [], reader = answer.body.getReader();
    for (let {done, value} = await reader.read(); !done; {done, value} = await reader.read()) {
      chunks.push(value);
      come += value.length;
      const percent = Math.floor(come / HAND_BYTES * 100);
      if (percent > told) self.postMessage({loaded: told = percent});
    }
    return new Blob(chunks);
  }));
  return new Response(new Blob(blobs).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

async function listen() {
  const [{GestureRecognizer}, wasm, task] = await Promise.all([
    import(handModel("vision_bundle.mjs")), unzip("wasm.bin"), unzip("model-1.bin", "model-2.bin")]);
  const files = {wasmLoaderPath: handModel("vision_wasm.mjs"),
                 wasmBinaryPath: URL.createObjectURL(new Blob([wasm], {type: "application/wasm"}))};
  // A real GPU answers a frame several times faster than the CPU, but a software one (no graphics driver for
  // the browser) is slower: time the first 8 frames on the GPU, and if they took over 45 ms the page starts this
  // worker again on the CPU (a second model in the same worker doesn't load).
  let delegate = self.location.hash === "#cpu" ? "CPU" : "GPU", times = delegate === "GPU" ? [] : null, model;
  const make = () => GestureRecognizer.createFromOptions(files, {
    baseOptions: {modelAssetBuffer: new Uint8Array(task), delegate}, runningMode: "VIDEO", numHands: 1
  });
  try { model = await make(); } catch { delegate = "CPU"; times = null; model = await make(); }
  self.onmessage = ({data: frame}) => {
    try {
      const start = performance.now();
      self.postMessage(gesture(model.recognizeForVideo(frame, start)));
      if (times?.push(performance.now() - start) === 8) {
        if (times.sort((a, b) => a - b)[4] > 45) self.postMessage("slow");
        times = null;
      }
    } finally {
      frame.close();
    }
  };
  self.postMessage({delegate});
  self.postMessage("ready");
}

if (typeof document === "undefined") listen().catch(() => self.postMessage("error"));

export function handControls(video, onGesture, onStatus) {
  let current;
  function close(session, error) {
    if (!session || session !== current) return;
    current = null;
    clearTimeout(session.timer);
    session.worker?.terminate();
    session.stream?.getTracks().forEach(track => track.stop());
    video.srcObject = null;
    onGesture("none", 0.5, 0.5);
    onStatus(error ? "error" : "off", error || "Camera off.");
  }

  async function start() {
    if (current) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.Worker || !window.OffscreenCanvas || !window.createImageBitmap) {
      onStatus("error", "Camera controls unavailable here. Use the buttons to play.");
      return;
    }
    const session = current = {};
    onStatus("loading", "Waiting for camera access…");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {facingMode: "user", width: {ideal: 640}, height: {ideal: 480}, frameRate: {ideal: 30}}, audio: false
      });
      // A permission prompt can outlive Stop, even across another Start.
      if (current !== session) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      session.stream = stream;
      stream.getVideoTracks()[0].onended = () => close(session, "Camera disconnected. Try again or use the buttons.");
      const fail = () => close(session, "Hand tracking unavailable. Try again or use the buttons.");
      session.timer = setTimeout(fail, 45000);
      video.muted = video.playsInline = true;
      video.srcObject = stream;
      onStatus("loading", "Loading hand tracking…");
      await video.play();
      if (current !== session) return;

      function hire(hash) {
        const worker = session.worker = new Worker(import.meta.url + hash, {type: "module"});
        worker.onerror = worker.onmessageerror = fail;
        worker.onmessage = answer;
        return worker;
      }
      let lastFrame = -1;
      // At most one frame in flight. A slower phone skips frames instead of
      // responding to an old pose, and the tree can keep drawing throughout.
      // The next frame goes as soon as the camera has one: no wait in between.
      const next = () => video.requestVideoFrameCallback ? video.requestVideoFrameCallback(send) : (session.timer = setTimeout(send, 16));
      async function send() {
        if (current !== session) return;
        if (video.readyState < 2 || lastFrame === video.currentTime) return next();
        lastFrame = video.currentTime;
        try {
          const frame = await createImageBitmap(video);
          if (current !== session) return frame.close();
          session.worker.postMessage(frame, [frame]);
        } catch {
          fail();
        }
      }
      function answer({data}) {
        if (current !== session) return;
        if (data === "error") return fail();
        if (data?.loaded >= 0) {   // a digit-wide space keeps 9% as wide as 10%, so the preview never jumps; not when the CPU's model takes over: the tree is already playing
          if (!session.ready) onStatus("loading", data.loaded < 100 ? `Loading hand tracking… ${String(data.loaded).padStart(2, "\u2007")}%` : "Starting hand tracking…");
          return;
        }
        clearTimeout(session.timer);
        if (data === "slow") {   // the tree keeps its last pose while the CPU's model loads (it's cached by now)
          session.worker.terminate();
          hire("#cpu");
          return;
        }
        if (data?.delegate) return;
        if (data === "ready") { if (!session.ready) onStatus("active", "Show an open palm."); session.ready = true; }
        else onGesture(...data);
        send();
      }
      hire("");
    } catch (error) {
      close(session, error.name === "NotAllowedError"
        ? "Camera access blocked. Allow it in your browser or use the buttons."
        : "Camera unavailable. Try again or use the buttons.");
    }
  }
  return {start, stop: () => close(current)};
}
