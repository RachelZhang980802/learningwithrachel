// Build display sizes from the original paintings without cropping or changing their aspect ratios.
import sharp from "sharp";
import { mkdir, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const source = fileURLToPath(new URL("../public/library-art/", import.meta.url));
const target = fileURLToPath(new URL("../public/writing-gallery/4k/", import.meta.url));
await mkdir(target, { recursive: true });
const covers = (await readdir(source)).filter(name => /^\d\d-.*\.webp$/.test(name)).sort();
if (covers.length !== 10) throw Error("Expected 10 original covers");
for (const name of covers) {
  const file = name.slice(0, 2) + ".webp";
  const info = await sharp(source + name)
    .resize(3840, 3840, { fit: "inside", kernel: sharp.kernel.lanczos3 })
    .sharpen({ sigma: 1.4, m1: 0.45, m2: 1.1 })
    .webp({ quality: 91, effort: 4, smartSubsample: true })
    .toFile(target + file);
  console.log(file, info.width, info.height, info.size);
}
