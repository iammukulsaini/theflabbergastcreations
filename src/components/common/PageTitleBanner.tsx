export function PageTitleBanner({ title }: { title: string }) {
  return (
    <div className="bg-[#f7f5f1] px-6 pb-10 pt-2 md:px-10">
      <div className="mx-auto flex max-w-[1300px] items-center justify-center bg-[#dfddd7] px-6 py-14 text-center md:py-16">
        <h1 className="font-display text-4xl font-normal tracking-tight text-[#100f17] sm:text-5xl">
          {title}
        </h1>
      </div>
    </div>
  );
}
