type PageIntroProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
};

export default function PageIntro({
  eyebrow,
  title,
  description,
  align = "left",
}: PageIntroProps) {
  const isCentered = align === "center";

  return (
    <div
      className={[
        isCentered ? "text-center" : "text-left",
        isCentered ? "mx-auto max-w-3xl" : "max-w-3xl",
      ].join(" ")}
    >
      {eyebrow ? (
        <p className="mb-2 text-xs uppercase tracking-[0.2em] text-neutral-400 sm:mb-3 sm:text-sm">
          {eyebrow}
        </p>
      ) : null}

      <h1 className="admin-page-title max-w-full text-balance text-3xl font-bold leading-tight text-current sm:text-4xl md:text-5xl lg:text-6xl">
        {title}
      </h1>

      {description ? (
        <p className="admin-page-description mt-3 max-w-2xl text-sm leading-6 text-current opacity-70 sm:mt-4 sm:text-base sm:leading-7">
          {description}
        </p>
      ) : null}
    </div>
  );
}
