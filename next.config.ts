import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // 상위 폴더에 다른 프로젝트의 lockfile 이 있으므로 루트를 이 폴더로 고정한다.
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
