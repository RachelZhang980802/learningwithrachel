import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { readXmind } from "../public/mindmaps/xmind-sheet.js";

const originals = new URL("../public/mindmaps/originals/", import.meta.url);
const maps = JSON.parse(await readFile(new URL("maps.json", originals), "utf8"));
const catalog = JSON.parse(await readFile(new URL("../catalog.json", originals), "utf8"));

for (const { id, title } of catalog) {
  test(`Text ${id} has one original canvas and ten distinct logic blanks`, async () => {
    const map = maps[id];
    assert.equal(map.title, title);
    if (id === "04") {
      assert.equal(map.interactiveSvg, "04-never-trust-appearances.svg");
      assert.deepEqual(map.pages, []);
      assert.match(await readFile(new URL(map.interactiveSvg, originals), "utf8"), /<svg\b/);
      assert.equal((await readFile(new URL(map.pdf, originals))).subarray(0,5).toString(), "%PDF-");
      assert.equal(map.gaps.length,10);
      for (const key of ["cue","answer"]) {
        assert.ok(map.gaps.every(g => g[key].trim()));
        assert.equal(new Set(map.gaps.map(g => g[key])).size,10);
      }
      const file = await readFile(new URL("04-never-trust-appearances.xmind", originals));
      const { root, pictures } = await readXmind(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
      assert.equal(root.title, title);
      assert.deepEqual(root.children.attached.map(t => t.title.split("\n")[0]),
        ["Setting the scene", "Matti’s assumptions", "The truth revealed"]);
      function descendants(t) { return [t, ...(t.children?.attached ?? []).flatMap(descendants)]; }
      const topics = descendants(root);
      const questions = topics.filter(t => t.notes?.plain?.content);
      const illustrated = topics.filter(t => t.image);
      assert.equal(illustrated.length, 6);
      for (const { image } of illustrated) {
        assert.ok(image.width > 0 && image.height > 0 && image.alt);
        assert.ok(pictures.get(image.src)?.size > 0, "The source file must contain each illustration");
      }
      assert.ok(topics.length > 30);
      assert.equal(new Set(topics.map(t => t.id)).size, topics.length);
      assert.equal(questions.length, 10);
      assert.equal(new Set(questions.map(t => t.notes.plain.content)).size, 10);
      assert.ok(questions.every(t => t.children?.attached?.length), "Every blank is a branch with visible supporting details");
      return;
    }
    if (id === "05") {
      assert.equal(map.interactiveSvg, "05-Courage-interactive.svg");
      assert.deepEqual(map.pages, []);
      assert.match(await readFile(new URL(map.interactiveSvg, originals), "utf8"), /<svg\b/);
      assert.equal(map.gaps.length, 10);
      assert.equal(map.details.length, 53);
      for (const gap of map.gaps) {
        assert.ok(gap.cue && gap.answer && gap.answerImage);
        await access(new URL(gap.answerImage, originals));
      }
      assert.equal(new Set(map.gaps.map(g => g.answer)).size, 10);
      return;
    }
    assert.equal(map.pages.length, id === "07" ? 2 : 1);
    for (const page of map.pages) await access(new URL(page.file, originals));
    assert.equal(map.gaps.length, 10);
    assert.equal(new Set(map.gaps.map(gap => gap.cue)).size, 10);
    assert.equal(new Set(map.gaps.map(gap => gap.answer)).size, 10);
    for (const { box: [x, y, w, h], cue, answer } of map.gaps) {
      assert.ok(cue && answer && w > 0 && h > 0);
      assert.ok(map.pages.some(({ box: [px, py, pw, ph] }) =>
        x >= px && y >= py && x + w <= px + pw && y + h <= py + ph
      ), `${answer} must cover a node on a source page`);
    }
  });
}

test("each multiline source topic has one answer box from its first line through its last", () => {
  // Sample points on opposite lines of the same topic in each static original.
  const samples = {
    "01": [[655, 126], [814, 178]],
    "02": [[654, 682], [728, 694]],
    "03": [[640, 359], [705, 373]],
    "05": [[520, 450], [730, 510]],
    "06": [[700, 19], [776, 32]],
    "07": [[866, 2993], [1192, 3164]],
    "08": [[1410, 562], [2140, 930]],
    "09": [[1230, 136], [1180, 149]],
    "10": [[302, 105], [390, 129]],
  };
  for (const [id, points] of Object.entries(samples)) {
    const boxes = [...maps[id].gaps, ...maps[id].details];
    const matches = points.map(([px, py]) => boxes.filter(({ box: [x, y, w, h] }) =>
      x <= px && px <= x + w && y <= py && py <= y + h));
    assert.equal(matches[0].length, 1, id);
    assert.deepEqual(matches[0], matches[1], id);
  }
});
