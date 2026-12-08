// Bibo the lion — Baby care's own flat-SVG mascot (original artwork, drawn
// with simple shapes; not copied from any other app's character).
export default function Mascot({ size = 96, className = '' }) {
  const mane = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return { cx: 60 + 40 * Math.cos(a), cy: 58 + 40 * Math.sin(a) };
  });
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={className} role="img" aria-label="Bibo">
      {mane.map((p, i) => <circle key={i} cx={p.cx} cy={p.cy} r="13" fill="#F59E0B" />)}
      <circle cx="60" cy="58" r="37" fill="#FBBF24" />
      <circle cx="34" cy="34" r="9" fill="#F59E0B" />
      <circle cx="86" cy="34" r="9" fill="#F59E0B" />
      <circle cx="34" cy="34" r="4.5" fill="#FCD34D" />
      <circle cx="86" cy="34" r="4.5" fill="#FCD34D" />
      <ellipse cx="60" cy="70" rx="17" ry="13" fill="#FEF3C7" />
      <circle cx="47" cy="55" r="4" fill="#1F2937" />
      <circle cx="73" cy="55" r="4" fill="#1F2937" />
      <circle cx="48.5" cy="53.5" r="1.4" fill="#fff" />
      <circle cx="74.5" cy="53.5" r="1.4" fill="#fff" />
      <path d="M55 66 Q60 62 65 66 Q63 71 60 71 Q57 71 55 66Z" fill="#D97706" />
      <path d="M60 71 Q60 77 54 78 M60 71 Q60 77 66 78" stroke="#92400E" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <circle cx="38" cy="66" r="4.5" fill="#FCA5A5" opacity="0.8" />
      <circle cx="82" cy="66" r="4.5" fill="#FCA5A5" opacity="0.8" />
    </svg>
  );
}
