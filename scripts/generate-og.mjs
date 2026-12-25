/** 공유용 이미지 public/og.png 를 만든다. 문구를 바꿨을 때만 `npm run og` 로 다시 실행한다. */
import fs from "node:fs/promises";
import path from "node:path";
import { createElement as h } from "react";
import { ImageResponse } from "next/og.js";

const root = path.resolve(import.meta.dirname, "..");
const font = (weight) =>
  fs.readFile(path.join(root, `node_modules/pretendard/dist/public/static/Pretendard-${weight}.otf`));
const row = (label, value, style = {}) =>
  h("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 30, ...style } }, h("span", null, label), h("span", null, value));

const image = new ImageResponse(
  h(
    "div",
    { style: { display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "space-between", padding: "0 72px", background: "#0b7a5e", color: "#fff", fontFamily: "Pretendard" } },
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", width: 540 } },
      h("div", { style: { fontSize: 76, fontWeight: 700, letterSpacing: -3 } }, "호주 워홀 계산소"),
      h("div", { style: { fontSize: 34, marginTop: 20, lineHeight: 1.45, wordBreak: "keep-all" } }, "2026–27 시급·세금·Super 실수령 계산기"),
    ),
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", width: 440, padding: "40px 40px 34px", background: "#fff", color: "#12322b", borderRadius: 10 } },
      h("div", { style: { fontSize: 26, color: "#47625b" } }, "Payslip 38시간, 캐주얼 최저시급"),
      h("div", { style: { fontSize: 74, fontWeight: 700, color: "#075743", letterSpacing: -2, marginTop: 6 } }, "$1,067.51"),
      row("세전 급여", "$1,255.90", { marginTop: 18 }),
      row("세금 15%", "−$188.39", { marginTop: 8 }),
      h("div", { style: { display: "flex", borderTop: "3px dashed #cfdcd6", margin: "24px -40px 20px" } }),
      row("Super 12%", "$150.71", { fontWeight: 700 }),
    ),
  ),
  {
    width: 1200,
    height: 630,
    fonts: [
      { name: "Pretendard", data: await font("Regular"), weight: 400 },
      { name: "Pretendard", data: await font("Bold"), weight: 700 },
    ],
  },
);
await fs.writeFile(path.join(root, "public/og.png"), Buffer.from(await image.arrayBuffer()));
console.log("public/og.png 를 만들었습니다.");
