import type { Metadata } from "next";
import { RouteList } from "@/components/ui";
import { routesIn } from "@/config/routes";

export const metadata: Metadata = { title: "페이지를 찾을 수 없습니다" };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-12 sm:px-6">
      <h1 className="text-3xl">페이지를 찾을 수 없어요</h1>
      <p className="mt-3">주소가 바뀌었거나 잘못 입력됐을 수 있어요. 아래 계산기에서 다시 시작하세요.</p>
      <div className="mt-8">
        <RouteList routes={routesIn("calculator")} />
      </div>
    </div>
  );
}
