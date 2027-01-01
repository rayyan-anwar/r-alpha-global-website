export default function InfinityMark() {
  return (
    <span className="infinity-brand-glyph" role="img" aria-label="R-Alpha infinity mark" data-brand-mark="r-alpha-infinity">
      <svg className="infinity-brand-svg" viewBox="0 0 48 32" aria-hidden="true" focusable="false">
        <ellipse className="infinity-brand-orbit infinity-brand-orbit-a" cx="24" cy="16" rx="21" ry="10" />
        <ellipse className="infinity-brand-orbit infinity-brand-orbit-b" cx="24" cy="16" rx="15" ry="7" />
        <path className="infinity-brand-path" d="M4 16c3.8-6.1 7.7-9.2 12-9.2S24.2 10 28 16s7.7 9.2 12 9.2S47.2 22.1 44 16 36.3 6.8 32 6.8 23.8 10 20 16s-7.7 9.2-12 9.2S.8 22.1 4 16Z" />
        <circle className="infinity-brand-node" cx="4" cy="16" r="1.6" />
        <circle className="infinity-brand-node infinity-brand-node-end" cx="44" cy="16" r="1.6" />
      </svg>
    </span>
  );
}
