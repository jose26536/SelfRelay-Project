type Props = {
  size?: number;
  className?: string;
  priority?: boolean;
  showWord?: boolean;
};

/** Official SelfRelay mark — transparent PNG, clipped to `size` so the 1024px asset cannot paint over the sidebar. */
export function NoroLogoMark({
  size = 32,
  className = "",
}: Omit<Props, "showWord" | "priority">) {
  return (
    <span
      className={`inline-block shrink-0 overflow-hidden ${className}`}
      style={{
        width: size,
        height: size,
        contain: "strict",
        clipPath: "inset(0)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/selfrelay-mark.png"
        alt=""
        width={size}
        height={size}
        className="block bg-transparent object-contain"
        style={{ width: size, height: size }}
      />
    </span>
  );
}

export function NoroWordmark({
  size = 32,
  className = "",
  showWord = true,
}: Props) {
  return (
    <span className={`inline-flex items-center gap-2.5 bg-transparent ${className}`}>
      <NoroLogoMark size={size} />
      {showWord ? (
        <span className="text-[15px] font-bold tracking-[-0.03em] text-[#0B152A]">
          SelfRelay
        </span>
      ) : null}
    </span>
  );
}
