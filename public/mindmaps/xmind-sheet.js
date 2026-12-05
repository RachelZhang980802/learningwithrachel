// Read the editable XMind sheet directly, including files saved again by XMind.
export async function readXmind(buffer) {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const decoder = new TextDecoder();
  const firstPossibleEnd = Math.max(0, bytes.length - 65557);
  let end = bytes.length - 22;
  while (end >= firstPossibleEnd && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < firstPossibleEnd) throw new Error("Missing ZIP directory");

  let entry = view.getUint32(end + 16, true);
  const count = view.getUint16(end + 10, true);
  let root;
  const pictures = new Map();
  for (let index = 0; index < count; index++) {
    if (view.getUint32(entry, true) !== 0x02014b50) throw new Error("Invalid XMind directory");
    const nameLength = view.getUint16(entry + 28, true);
    const extraLength = view.getUint16(entry + 30, true);
    const commentLength = view.getUint16(entry + 32, true);
    const name = decoder.decode(bytes.subarray(entry + 46, entry + 46 + nameLength));
    const isImage = /^resources\/[^/]+\.(?:png|jpe?g|webp)$/i.test(name);
    if (name === "content.json" || isImage) {
      const header = view.getUint32(entry + 42, true);
      const offset = header + 30 + view.getUint16(header + 26, true) + view.getUint16(header + 28, true);
      const compressed = bytes.subarray(offset, offset + view.getUint32(entry + 20, true));
      const method = view.getUint16(entry + 10, true);
      let data = new Blob([compressed]);
      if (method === 8) {
        const stream = data.stream().pipeThrough(new DecompressionStream("deflate-raw"));
        data = await new Response(stream).blob();
      } else if (method !== 0) throw new Error("Unsupported XMind compression");
      if (isImage) {
        const extension = name.split(".").pop().toLowerCase();
        const mime = extension === "jpg" ? "jpeg" : extension;
        pictures.set("xap:" + name, data.slice(0, data.size, "image/" + mime));
      } else {
        const [sheet] = JSON.parse(await data.text());
        root = sheet?.rootTopic;
      }
    }
    entry += 46 + nameLength + extraLength + commentLength;
  }
  if (!root) throw new Error("Missing XMind topics");
  return { root, pictures };
}

const svgNS = "http://www.w3.org/2000/svg";
function svgElement(tag, attributes, parent) {
  const el = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, String(value));
  if (parent) parent.append(el);
  return el;
}

export function drawXmind({ root: rootTopic, pictures }) {
  const font = 'Georgia, "Times New Roman", serif';
  const measure = document.createElement("canvas").getContext("2d");
  const columns = [], origins = [], gaps = [], details = [];
  const gapBetweenTopics = depth => depth === 0 ? 42 : depth === 1 ? 18 : 7;
  const pad = 24;

  function measureTopic(topic, depth, color) {
    const size = depth === 0 ? 23 : depth === 1 ? 19 : depth === 2 ? 17 : 15;
    const strong = depth < 3 || Boolean(topic.children?.attached?.length);
    measure.font = (strong ? "bold " : "") + size + "px " + font;
    const maximum = [180, 200, 202, 256, 278][Math.min(depth, 4)];
    const lines = [];
    for (const paragraph of topic.title.split("\n")) {
      let line = "";
      for (const word of paragraph.split(/\s+/)) {
        const candidate = line ? line + " " + word : word;
        if (line && measure.measureText(candidate).width > maximum) { lines.push(line); line = word; }
        else line = candidate;
      }
      if (line) lines.push(line);
    }
    const widths = lines.map(line => measure.measureText(line).width);
    const picture = topic.image;
    if (picture && !pictures.has(picture.src)) throw new Error("Missing embedded XMind picture");
    const pictureWidth = picture?.width || 0;
    const pictureHeight = picture ? picture.height + 8 : 0;
    const width = Math.ceil(Math.max(...widths, pictureWidth)) + 20;
    const height = lines.length * (size + 4) + (depth < 2 ? 14 : 6) + pictureHeight;
    columns[depth] = Math.max(columns[depth] || 0, width);
    const children = (topic.children?.attached || []).map(child => measureTopic(child, depth + 1,
      depth === 0 ? child.style?.properties?.["line-color"] || color : color));
    const childrenHeight = children.reduce((sum, child) => sum + child.extent, 0)
      + Math.max(0, children.length - 1) * gapBetweenTopics(depth);
    return { topic, depth, size, strong, lines, widths, width, height, pictureHeight, children, color, childrenHeight,
      extent: Math.max(height, childrenHeight) };
  }

  const root = measureTopic(rootTopic, 0, "#be6987");
  columns.reduce((x, column, depth) => { origins[depth] = x; return x + column + 48; }, pad);
  const width = origins.at(-1) + columns.at(-1) + pad;
  const height = root.extent + 2 * pad;
  const svg = svgElement("svg", { viewBox: `0 0 ${width} ${height}`, width, height, class: "xmind-sheet",
    role: "group", "aria-label": rootTopic.title, "font-family": font });
  const branches = svgElement("g", { fill: "none", "stroke-width": 1.7, "stroke-linecap": "round" }, svg);
  const topics = svgElement("g", {}, svg);
  function draw(node, top, parent) {
    const { topic, depth, lines, widths, strong, size } = node;
    const x = origins[depth], cy = top + node.extent / 2, y = cy - node.height / 2;
    const props = topic.style?.properties || {};
    const group = svgElement("g", { "data-topic-id": topic.id }, topics);
    if (parent) {
      const [px, py] = parent, mid = x - 23;
      const bend = Math.sign(cy - py) * Math.min(7, Math.abs(cy - py) / 2);
      svgElement("path", { d: `M ${px} ${py} H ${mid - 12} Q ${mid} ${py} ${mid} ${py + bend} V ${cy - bend} Q ${mid} ${cy} ${mid + 8} ${cy} H ${x}`,
        stroke: node.color }, branches);
    }
    if (depth < 2) svgElement("rect", { x, y, width: node.width, height: node.height, rx: 3,
      fill: props["svg:fill"] || "#f5accf" }, group);
    else svgElement("path", { d: `M ${x} ${y+node.height-1} h ${node.width}`, stroke: node.color,
      fill: "none", "stroke-width": 1.1 }, group);
    const first = cy - node.pictureHeight / 2 - (lines.length - 1) * (size + 4) / 2;
    if (topic.image) {
      const { src, width, height, alt } = topic.image;
      const embedded = svgElement("image", { x: x + (node.width - width) / 2,
        y: y + node.height - height - 4, width, height,
        href: URL.createObjectURL(pictures.get(src)), role: "img", "aria-label": alt || topic.title }, group);
      svgElement("title", {}, embedded).textContent = alt || topic.title;
    }
    const titleBoxes = [], answerNodes = [];
    const cue = topic.notes?.plain?.content?.trim();
    lines.forEach((line, i) => {
      const isRange = /^Paragraphs? \d/.test(line);
      const cx = depth < 2 ? x + node.width / 2 : x + 9;
      const baseline = first + i * (size + 4) + size * .33;
      const text = svgElement("text", { x: cx, y: baseline, "text-anchor": depth < 2 ? "middle" : "start",
        "font-size": isRange ? size * .73 : size, "font-weight": strong && !isRange ? "bold" : "normal",
        fill: props["fo:color"] || "#332032" }, group);
      text.textContent = line;
      const textSize = isRange ? size * .73 : size;
      const textWidth = isRange ? widths[i] * .73 : widths[i];
      const box = [depth < 2 ? cx - textWidth / 2 : cx, baseline - textSize * .87, textWidth, textSize * 1.14];
      if (cue && !isRange) {
        titleBoxes.push(box);
        answerNodes.push(text);
      } else details.push({ box, answer: line, answerNodes: [text] });
    });
    if (cue) {
      const left = Math.min(...titleBoxes.map(b=>b[0])) - 2, top = titleBoxes[0][1] - 1;
      const right = Math.max(...titleBoxes.map(b=>b[0]+b[2])) + 2;
      const bottom = titleBoxes.at(-1)[1] + titleBoxes.at(-1)[3] + 1;
      gaps.push({ box: [left,top,right-left,bottom-top], cue, answer: topic.title.split("\n")[0], answerNodes });
    }
    let next = cy - node.childrenHeight / 2;
    for (const child of node.children) {
      draw(child, next, [x + node.width, cy]);
      next += child.extent + gapBetweenTopics(depth);
    }
  }
  draw(root, pad, null);
  return { width, height, artwork: svg, gaps, lines: details, pages: [] };
}
