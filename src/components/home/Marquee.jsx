export default function Marquee() {
  const text = "DISCIPLINE ✦ FIRE ✦ IRON ✦ FUDO ✦ ";
  const repeatedText = text.repeat(8);

  return (
    <div className="relative overflow-hidden border-y border-border-subtle bg-bg-primary py-3">
      <div className="marquee-track">
        <span className="font-display text-brand-red text-sm md:text-base tracking-[0.2em] whitespace-nowrap">
          {repeatedText}
        </span>
        <span className="font-display text-brand-red text-sm md:text-base tracking-[0.2em] whitespace-nowrap">
          {repeatedText}
        </span>
      </div>
    </div>
  );
}
