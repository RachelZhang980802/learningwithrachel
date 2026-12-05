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
      assert.equal(map.xmind, "04-never-trust-appearances.xmind");
      assert.equal(map.pages, undefined);
      const file = await readFile(new URL(map.xmind, originals));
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
