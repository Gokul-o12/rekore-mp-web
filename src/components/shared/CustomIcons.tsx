export function EcoCartIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Leaf inside */}
      <path d="M45 45 C45 20 75 20 75 45 C75 70 45 70 45 45Z" fill="#588C42" stroke="#2B2D31" strokeWidth="6" strokeLinejoin="round" />
      <path d="M45 70 L75 20" stroke="#2B2D31" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      {/* Yellow Basket */}
      <path d="M25 35 L85 35 L75 75 L35 75 Z" fill="#F5C342" stroke="#2B2D31" strokeWidth="6" strokeLinejoin="round" />
      {/* Cart lines */}
      <path d="M10 15 L20 15 L25 35" stroke="#2B2D31" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M35 55 L75 55" stroke="#2B2D31" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      {/* Wheels */}
      <circle cx="40" cy="88" r="5" fill="#2B2D31" />
      <circle cx="70" cy="88" r="5" fill="#2B2D31" />
    </svg>
  );
}

export function EcoChatIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Background Yellow Bubble */}
      <path d="M20 20 h45 a10 10 0 0 1 10 10 v35 a10 10 0 0 1 -10 10 h-25 l-15 15 v-15 a10 10 0 0 1 -5 -5 Z" fill="#F5C342" stroke="#2B2D31" strokeWidth="6" strokeLinejoin="round" />
      {/* Lines in yellow bubble */}
      <path d="M35 40 h15 M35 55 h10" stroke="#2B2D31" strokeWidth="6" strokeLinecap="round" />
      {/* Foreground Green Leaf Bubble */}
      <path d="M50 45 C50 15 90 15 90 50 C90 85 50 100 50 100 C50 100 50 45 50 45Z" fill="#588C42" stroke="#2B2D31" strokeWidth="6" strokeLinejoin="round" />
      {/* Leaf vein */}
      <path d="M50 100 C50 100 65 75 90 50" stroke="#2B2D31" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function EcoHeartIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Yellow Hand base */}
      <path d="M10 65 L40 65 L45 75 L80 75 C 85 75 90 80 90 85 L90 90 L10 90 Z" fill="#F5C342" stroke="#2B2D31" strokeWidth="6" strokeLinejoin="round" />
      {/* Thumb / Fingers */}
      <path d="M40 65 C 35 55 25 55 20 65" stroke="#2B2D31" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M60 75 L85 75 M70 85 L90 85" stroke="#2B2D31" strokeWidth="6" strokeLinecap="round" />
      {/* Green Heart */}
      <path d="M50 70 C50 70 20 45 20 25 C20 10 45 10 50 25 C55 10 80 10 80 25 C80 45 50 70 50 70Z" fill="#588C42" stroke="#2B2D31" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
