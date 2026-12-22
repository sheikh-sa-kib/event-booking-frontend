/** Artwork drawn from the event itself: rows of seats around a stage, coloured by its slug. */
const SCHEMES = [
  { bg: '#4231D4', seat: '#FFFFFF', stage: '#FFB000' },
  { bg: '#FFB000', seat: '#19142E', stage: '#FFFFFF' },
  { bg: '#B01E54', seat: '#FFE3EC', stage: '#FFB000' },
  { bg: '#0B6B5A', seat: '#E3FFF6', stage: '#FFB000' },
  { bg: '#19142E', seat: '#A9A1FF', stage: '#FF6B57' },
  { bg: '#E4492F', seat: '#FFF1EC', stage: '#19142E' },
];

export function Poster({ slug, className = '' }: { slug: string; className?: string }) {
  const hash = [...slug].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const { bg, seat, stage } = SCHEMES[hash % SCHEMES.length]!;
  const rows = 4 + (hash % 3);
  const stageX = 100 + ((hash >> 3) % 200);

  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <rect width="400" height="240" fill={bg} />
      <circle cx={stageX} cy="-10" r="62" fill={stage} />
      {Array.from({ length: rows }, (_, i) => {
        const r = 100 + i * 28;
        return (
          <circle
            key={i}
            cx={stageX}
            cy="-10"
            r={r}
            fill="none"
            stroke={seat}
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray={`0.1 ${18 + (hash % 4)}`}
            opacity={1 - i * 0.14}
          />
        );
      })}
    </svg>
  );
}
