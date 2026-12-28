const params = new URLSearchParams(location.search);
const id = params.get("article") || "01";
const mapRevision = params.get("rev") || "latest";
const viewport = document.getElementById("viewport");
const sheet = document.getElementById("sheet");
const feedback = document.getElementById("feedback");
const close = document.getElementById("close");

function leave() {
  if (window.parent === window) location.assign(`/?open=reading&article=${encodeURIComponent(id)}`);
  else window.parent.postMessage({ type: "close-reading-mindmap" }, location.origin);
}
close.addEventListener("click", leave);
document.addEventListener("keydown", event => { if (event.key === "Escape") leave(); });

function place(element, [x, y, width, height]) {
  Object.assign(element.style, { left: x + "px", top: y + "px", width: width + "px", height: height + "px" });
}

function display(map) {
  const { width, height, pages, gaps } = map;
  document.title = map.title + " · Mindmap";
  viewport.setAttribute("aria-label", map.title + " — interactive mind map");
  document.body.style.setProperty("--paper", map.paper);
  if (map.title === "Courage" || map.pages?.some(page => page.file === "05-Courage-latest.png")) document.body.classList.add("xmind-thumbnail");
  if (window.parent !== window) window.parent.postMessage({ type: "mindmap-paper", paper: map.paper }, location.origin);
  sheet.style.width = width + "px";
  sheet.style.height = height + "px";
  let scale = 1, x = 0, y = 0, fitted = true;
  let size = [viewport.clientWidth, viewport.clientHeight];
  const fitBoost = map.title === "Courage" ? 1.28 : 1;
  const fitScale = () => Math.min((size[0] - 14) / width, (size[1] - 14) / height) * fitBoost;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  function position() {
    // A small map stays centered. At reading scale its outer edges remain reachable.
    x = width * scale < size[0] ? (size[0] - width * scale) / 2 : clamp(x, size[0] - width * scale - 16, 16);
    y = height * scale < size[1] ? (size[1] - height * scale) / 2 : clamp(y, size[1] - height * scale - 16, 16);
    sheet.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
    sheet.style.setProperty("--screen-pixel", (1 / scale) + "px");
  }
  function fit() {
    fitted = true;
    scale = fitScale();
    x = (size[0] - width * scale) / 2;
    y = (size[1] - height * scale) / 2;
    position();
  }
  function zoom(factor, cx = size[0] / 2, cy = size[1] / 2, toX = cx, toY = cy) {
    const next = clamp(scale * factor, fitScale() * .6, Math.max(fitScale() * 12, 4));
    x = toX - (cx - x) * next / scale;
    y = toY - (cy - y) * next / scale;
    scale = next; fitted = false; position();
  }

  if (map.artwork) sheet.append(map.artwork);
  for (const page of pages) {
    const img = document.createElement("img");
    img.alt = page.alt || map.title;
    img.draggable = false;
    place(img, page.box);
    img.src = "./originals/" + page.file;
    img.addEventListener("error", () => {
      feedback.hidden = false; feedback.textContent = "The map image could not load. Reload to try again.";
    });
    sheet.append(img);
  }
  function addLabel(label) {
    const correction = document.createElement("span");
    correction.className = "corrected-label";
    place(correction, label.box);
    Object.assign(correction.style, { background: label.paper, color: label.ink, font: label.font });
    if (label.align === "left") Object.assign(correction.style, { justifyItems: "start", textAlign: "left" });
    correction.textContent = label.text;
    sheet.append(correction);
    return correction;
  }
  const shown = new Set();
  const entries = [...gaps, ...map.details];
  const progress = document.getElementById("progress");
  const all = document.getElementById("all-answers");
  const hide = document.getElementById("hide-answers");
  hide.hidden = !map.interactiveSvg;
  const updateProgress = () => {
    progress.textContent = `${shown.size} / ${entries.length}`;
    all.textContent = hide.hidden && shown.size === entries.length ? "Hide all" : "Show all";
  };
  const controls = [];
  function describe(gap, number) {
    const message = shown.has(number) ? gap.answer : gap.cue;
    feedback.textContent = message ? (gap.cue ? `${number}. ${message}` : message) : "";
    feedback.hidden = !message;
  }
  for (const [index, gap] of entries.entries()) {
    const number = index + 1, button = document.createElement("button");
    button.type = "button";
    button.className = gap.cue ? "gap" : "gap detail-gap";
    place(button, gap.box);
    const marker = document.createElement("span");
    marker.className = "gap-number";
    marker.textContent = gap.cue ? String(number) : "";
    button.append(marker);
    button.style.fontSize = Math.min(gap.box[3] * .75, gap.box[2] * .44, map.markerSize) + "px";
    const revealLabel = gap.cue ? `Reveal blank ${number}. ${gap.cue}` : `Reveal answer box ${number - gaps.length}`;
    const useNativeAnswerImage = map.title === "Courage" && gap.answerImage;
    let answerNodes;
    if (useNativeAnswerImage) {
      const answerImage = document.createElement("img");
      answerImage.className = "answer-image";
      answerImage.alt = gap.answer;
      answerImage.draggable = false;
      answerImage.src = `./originals/${gap.answerImage}`;
      place(answerImage, gap.box);
      sheet.append(answerImage);
      answerNodes = [answerImage];
    } else {
      answerNodes = gap.answerNodes ?? (gap.labels ?? []).map(addLabel);
    }
    function setRevealed(revealed) {
      button.setAttribute("aria-pressed", String(revealed));
      button.setAttribute("aria-label", revealed ? `Hide ${gap.answer}` : revealLabel);
      marker.hidden = revealed;
      for (const node of answerNodes) node.style.visibility = revealed ? "visible" : "hidden";
    }
    controls.push(setRevealed);
    setRevealed(false);
    button.addEventListener("pointerenter", event => { if (event.pointerType === "mouse" && !pointers.size) describe(gap, number); });
    button.addEventListener("pointerleave", () => { if (!button.matches(":focus-visible")) feedback.hidden = true; });
    button.addEventListener("focus", () => {
      if (!button.matches(":focus-visible")) return;
      const [gx, gy, gw, gh] = gap.box;
      const targetScale = Math.max(scale, Math.min(2, 24 / gh, (size[0] - 48) / gw));
      const bounds = button.getBoundingClientRect();
      if (targetScale > scale || bounds.left < 8 || bounds.right > size[0] - 8 || bounds.top < 8 || bounds.bottom > size[1] - 54) {
        scale = targetScale; fitted = false;
        x = size[0] / 2 - (gx + gw / 2) * scale;
        y = size[1] / 2 - (gy + gh / 2) * scale;
        position();
      }
      describe(gap, number);
    });
    button.addEventListener("blur", () => { feedback.hidden = true; });
    button.addEventListener("click", event => {
      if (event.detail && dragged) return;
      if (shown.has(number)) shown.delete(number); else shown.add(number);
      setRevealed(shown.has(number));
      updateProgress();
      describe(gap, number);
    });
    sheet.append(button);
  }

  function setAll(reveal) {
    shown.clear();
    controls.forEach((setRevealed, index) => {
      if (reveal) shown.add(index + 1);
      setRevealed(reveal);
    });
    feedback.hidden = true;
    updateProgress();
  }
  all.addEventListener("click", () => setAll(!hide.hidden || shown.size !== entries.length));
  hide.addEventListener("click", () => setAll(false));
  updateProgress();

  const pointers = new Map();
  let dragged = false, origin;
  const midpoint = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  viewport.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    const point = [event.clientX, event.clientY];
    if (!pointers.size) { dragged = false; origin = point; }
    pointers.set(event.pointerId, point);
    event.target.setPointerCapture(event.pointerId);
    if (pointers.size > 1) dragged = true;
  });
  viewport.addEventListener("pointermove", event => {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const point = [event.clientX, event.clientY];
    const before = [...pointers.values()];
    pointers.set(event.pointerId, point);
    if (pointers.size === 2) {
      const after = [...pointers.values()];
      const from = midpoint(...before), to = midpoint(...after);
      zoom(distance(...after) / Math.max(1, distance(...before)), ...from, ...to);
    } else if (pointers.size === 1 && (dragged || distance(origin, point) > 4)) {
      const start = dragged ? previous : origin;
      dragged = true; fitted = false;
      x += point[0] - start[0]; y += point[1] - start[1];
      position();
    }
    if (dragged) { viewport.classList.add("dragging"); feedback.hidden = true; }
  });
  function release(event) {
    pointers.delete(event.pointerId);
    if (!pointers.size) viewport.classList.remove("dragging");
  }
  viewport.addEventListener("pointerup", release);
  viewport.addEventListener("pointercancel", release);
  viewport.addEventListener("lostpointercapture", release);
  viewport.addEventListener("wheel", event => {
    event.preventDefault();
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
    zoom(Math.exp(-clamp(delta, -160, 160) * .0035), event.clientX, event.clientY);
  }, { passive: false });
  viewport.addEventListener("dblclick", event => {
    if (!event.target.closest("button")) zoom(1.75, event.clientX, event.clientY);
  });
  document.getElementById("minus").onclick = () => zoom(1 / 1.45);
  document.getElementById("plus").onclick = () => zoom(1.45);
  document.getElementById("fit").onclick = fit;
  document.addEventListener("keydown", event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "+" || event.key === "=") zoom(1.45);
    else if (event.key === "-") zoom(1 / 1.45);
    else if (event.key === "0") fit();
    else if (event.key.startsWith("Arrow")) {
      const offset = { ArrowLeft: [65, 0], ArrowRight: [-65, 0], ArrowUp: [0, 65], ArrowDown: [0, -65] }[event.key];
      if (!offset) return;
      fitted = false; x += offset[0]; y += offset[1]; position();
    } else return;
    event.preventDefault();
  });
  fit();
  new ResizeObserver(() => {
    const previous = size;
    size = [viewport.clientWidth, viewport.clientHeight];
    if (fitted) fit();
    else { x += (size[0] - previous[0]) / 2; y += (size[1] - previous[1]) / 2; position(); }
  }).observe(viewport);
  viewport.setAttribute("aria-busy", "false");
}

try {
  const response = await fetch(`./originals/maps.json?rev=${encodeURIComponent(mapRevision)}`);
  if (!response.ok) throw Error();
  const maps = await response.json();
  if (!Object.hasOwn(maps, id)) throw Error();
  const map = maps[id];
  if (map.interactiveSvg) {
    const response = await fetch("./originals/" + map.interactiveSvg);
    if (!response.ok) throw Error();
    const svg = new DOMParser().parseFromString(await response.text(), "image/svg+xml").documentElement;
    if (svg.localName !== "svg") throw Error();
    const entries = [...map.gaps, ...map.details];
    for (const node of svg.querySelectorAll("[data-item]")) {
      (entries[Number(node.dataset.item)].answerNodes ??= []).push(node);
    }
    map.artwork = svg;
    document.body.classList.add("interactive-pdf");
    document.getElementById("instructions").textContent = "Click any node to reveal it or hide it again. Drag to move, scroll or pinch to zoom.";
  }
  if (map.pdf) {
    const download = document.getElementById("xmind-download");
    download.href = "./originals/" + map.pdf;
    download.download = map.title + ".pdf";
    download.title = "Download the original PDF";
    download.setAttribute("aria-label", download.title);
    download.hidden = false;
  }
  if (map.xmind && !map.pages?.length && !map.interactiveSvg) {
    const sourceUrl = new URL("./originals/" + map.xmind, location.href);
    const download = document.getElementById("xmind-download");
    download.href = sourceUrl.href;
    download.download = map.xmind;
    download.hidden = false;
    const { readXmind, drawXmind } = await import("./xmind-sheet.js");
    const source = await fetch(sourceUrl);
    if (!source.ok) throw new Error("Could not load the XMind document");
    const topics = await readXmind(await source.arrayBuffer());
    const drawn = drawXmind(topics);
    // Anchor the curated questions to the matching nodes in the latest XMind.
    // The remaining nodes stay independently interactive as detail boxes.
    const normalize = value => String(value || "").replace(/\s+/g, " ").trim();
    const drawnNodes = [...drawn.gaps, ...drawn.details];
    const alignedGaps = map.gaps.map(gap => {
      const target = drawnNodes.find(node => normalize(node.answer) === normalize(gap.target || gap.answer));
      return target ? { ...gap, box: target.box } : gap;
    });
    const anchored = new Set(alignedGaps.map(gap => normalize(gap.target || gap.answer)));
    const remainingDetails = drawn.details.filter(detail => !anchored.has(normalize(detail.answer)));
    display({ ...map, ...drawn, gaps: alignedGaps, details: remainingDetails });
  } else display(map);
} catch {
  feedback.textContent = "This map could not be loaded. Please reload or return to the text.";
  feedback.hidden = false;
  viewport.setAttribute("aria-busy", "false");
}
