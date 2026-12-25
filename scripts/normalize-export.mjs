/**
 * Windows 에서 Next.js 정적 내보내기의 프리패치 파일 이름을 바로잡는다.
 *
 * 라우터는 `__next.a.b.txt` 를 요청하지만, Windows 에서는 경로 구분자가 "\" 라서
 * 파일이 `__next.a/b.txt` 로 만들어져 404 가 난다. 다른 OS 에서는 할 일이 없다.
 */
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve(import.meta.dirname, "../out");
const folders = fs
  .readdirSync(OUT, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name.startsWith("__next."))
  .map((entry) => path.join(entry.parentPath, entry.name));

let moved = 0;
for (const folder of folders) {
  for (const entry of fs.readdirSync(folder, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const source = path.join(entry.parentPath, entry.name);
    const dotted = path.relative(path.dirname(folder), source).split(path.sep).join(".");
    fs.renameSync(source, path.join(path.dirname(folder), dotted));
    moved++;
  }
  fs.rmSync(folder, { recursive: true });
}
if (moved) console.log(`프리패치 파일 ${moved}개의 이름을 바로잡았습니다.`);
