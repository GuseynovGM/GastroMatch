export default function Logo() {
  return (
    <div className="logo">
      <svg className="logo__icon" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Fork */}
        <line x1="10" y1="6" x2="10" y2="20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="14" y1="6" x2="14" y2="20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="18" y1="6" x2="18" y2="20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M10 20 Q14 26 14 30 L14 42" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
        {/* Knife */}
        <path d="M34 6 C34 6 38 10 38 18 L38 20 L30 20 L30 42" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        {/* Spark / match dot */}
        <circle cx="38" cy="10" r="3" fill="var(--accent)" opacity="0.9"/>
        <circle cx="38" cy="10" r="6" fill="var(--accent)" opacity="0.2"/>
      </svg>
      <div className="logo__text">
        <span className="logo__gastro">Gastro</span><span className="logo__match">Match</span>
      </div>
    </div>
  );
}
