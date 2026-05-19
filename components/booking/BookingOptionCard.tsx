type BookingOptionCardProps = {
  titulo: string;
  subtitulo?: string;
  activo?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
  theme?: "oscuro" | "claro";
  onClick?: () => void;
};

export default function BookingOptionCard({
  titulo,
  subtitulo,
  activo = false,
  primaryColor = "#22c55e",
  secondaryColor = "#ef4444",
  theme = "oscuro",
  onClick,
}: BookingOptionCardProps) {
  const isLight = theme === "claro";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`premium-focus group w-full rounded-2xl border p-4 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl active:translate-y-0 active:scale-[0.99] sm:p-5 ${
        activo
          ? "text-white"
          : isLight
          ? "bg-white text-neutral-950 hover:bg-neutral-50"
          : "bg-neutral-900 text-white hover:bg-neutral-900/80"
      }`}
      style={{
        backgroundColor: activo ? primaryColor : undefined,
        borderColor: activo
          ? primaryColor
          : isLight
            ? "rgba(15,23,42,0.12)"
            : "rgba(255,255,255,0.1)",
        boxShadow: activo
          ? `0 18px 45px ${primaryColor}24, inset 0 0 0 1px ${primaryColor}`
          : undefined,
      }}
    >
      <div className="flex min-h-[72px] flex-col justify-center sm:min-h-[84px]">
        <span
          className="mb-3 h-2 w-10 rounded-full transition-all duration-300 group-hover:w-14"
          style={{ backgroundColor: activo ? primaryColor : secondaryColor }}
        />
        <h3 className="text-base font-semibold leading-tight sm:text-lg">
          {titulo}
        </h3>

        {subtitulo ? (
          <p
            className={`mt-1 break-words text-sm leading-5 sm:text-base ${
              activo
                ? "text-white/75"
                : isLight
                  ? "text-neutral-500"
                  : "text-neutral-400"
            }`}
          >
            {subtitulo}
          </p>
        ) : null}
      </div>
    </button>
  );
}
