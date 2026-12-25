export function InfoPage({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6 sm:pt-14">
      <h1 className="text-[1.75rem] sm:text-4xl">{heading}</h1>
      <div className="prose-ko mt-6">{children}</div>
    </div>
  );
}
