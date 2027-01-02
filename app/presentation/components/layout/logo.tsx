interface LogoProps {
  h: number;
  eager?: boolean;
}

export function Logo({ h, eager }: LogoProps) {
  return (
    <span className="brand-lockup" style={{ gap: h / 4, fontSize: h * 0.54 }}>
      <img
        src="/sambasku.svg"
        alt="SambasKu"
        width={h}
        height={h}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
      />
      <span aria-hidden>SambasKu</span>
    </span>
  );
}
