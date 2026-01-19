
export function DiyaIcon({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 100 100" 
      className={className}
      fill="none"
    >
      {/* Flame */}
      <path 
        d="M50 10 C50 10, 45 25, 45 35 C45 42, 47 45, 50 45 C53 45, 55 42, 55 35 C55 25, 50 10, 50 10 Z" 
        fill="#FFA500"
        className="animate-flicker"
      />
      <path 
        d="M50 15 C50 15, 47 25, 47 32 C47 37, 48 39, 50 39 C52 39, 53 37, 53 32 C53 25, 50 15, 50 15 Z" 
        fill="#FFD700"
        className="animate-pulse"
      />
      
      {/* Diya Bowl */}
      <ellipse cx="50" cy="55" rx="30" ry="8" fill="#8B4513" />
      <path 
        d="M20 55 Q20 65, 30 68 L70 68 Q80 65, 80 55 Z" 
        fill="#A0522D"
      />
      <ellipse cx="50" cy="55" rx="25" ry="6" fill="#CD853F" />
      
      {/* Diya Spouts */}
      <path d="M20 55 Q15 57, 12 60 L18 62 Q20 59, 20 55 Z" fill="#8B4513" />
      <path d="M80 55 Q85 57, 88 60 L82 62 Q80 59, 80 55 Z" fill="#8B4513" />
      
      {/* Decorative dots */}
      <circle cx="40" cy="60" r="2" fill="#FFD700" />
      <circle cx="50" cy="62" r="2" fill="#FFD700" />
      <circle cx="60" cy="60" r="2" fill="#FFD700" />
    </svg>
  );
}


export function RangoliIcon({ className = "w-16 h-16" }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 100 100" 
      className={className}
      fill="none"
    >
      <g opacity="0.15">
        {/* Outer circle */}
        <circle cx="50" cy="50" r="45" stroke="#EC4899" strokeWidth="3" className="animate-spin-slow" style={{ transformOrigin: 'center' }} />
        
        {/* Middle circle */}
        <circle cx="50" cy="50" r="30" stroke="#FCD34D" strokeWidth="3" className="animate-spin-slow-reverse" style={{ transformOrigin: 'center' }} />
        
        {/* Inner circle */}
        <circle cx="50" cy="50" r="15" stroke="#F97316" strokeWidth="3" className="animate-spin-slow" style={{ transformOrigin: 'center' }} />
        
        {/* Petals */}
        <path d="M50 5 Q60 25, 50 35 Q40 25, 50 5 Z" fill="#EC4899" />
        <path d="M95 50 Q75 60, 65 50 Q75 40, 95 50 Z" fill="#FCD34D" />
        <path d="M50 95 Q40 75, 50 65 Q60 75, 50 95 Z" fill="#F97316" />
        <path d="M5 50 Q25 40, 35 50 Q25 60, 5 50 Z" fill="#EC4899" />
      </g>
    </svg>
  );
}


export function ChristmasTreeIcon({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 100 100" 
      className={className}
      fill="none"
    >
      {/* Star on top */}
      <path 
        d="M50 5 L52 15 L62 15 L54 21 L57 31 L50 25 L43 31 L46 21 L38 15 L48 15 Z" 
        fill="#FFD700"
        className="animate-pulse"
      />
      
      {/* Tree layers */}
      <path d="M50 20 L30 40 L35 40 L20 55 L25 55 L15 70 L85 70 L75 55 L80 55 L65 40 L70 40 Z" fill="#228B22" />
      
      {/* Tree trunk */}
      <rect x="45" y="70" width="10" height="15" fill="#8B4513" />
      
      {/* Ornaments */}
      <circle cx="50" cy="45" r="3" fill="#FF0000" className="animate-twinkle" />
      <circle cx="40" cy="52" r="3" fill="#FFD700" className="animate-twinkle" style={{ animationDelay: '0.2s' }} />
      <circle cx="60" cy="52" r="3" fill="#0000FF" className="animate-twinkle" style={{ animationDelay: '0.4s' }} />
      <circle cx="35" cy="62" r="3" fill="#FF00FF" className="animate-twinkle" style={{ animationDelay: '0.6s' }} />
      <circle cx="50" cy="60" r="3" fill="#00FF00" className="animate-twinkle" style={{ animationDelay: '0.3s' }} />
      <circle cx="65" cy="62" r="3" fill="#FF0000" className="animate-twinkle" style={{ animationDelay: '0.5s' }} />
    </svg>
  );
}


export function SnowflakeIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 100 100" 
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    >
      {/* Main axes */}
      <line x1="50" y1="10" x2="50" y2="90" />
      <line x1="10" y1="50" x2="90" y2="50" />
      <line x1="20" y1="20" x2="80" y2="80" />
      <line x1="80" y1="20" x2="20" y2="80" />
      
      {/* Branches */}
      <line x1="50" y1="10" x2="42" y2="20" />
      <line x1="50" y1="10" x2="58" y2="20" />
      <line x1="50" y1="90" x2="42" y2="80" />
      <line x1="50" y1="90" x2="58" y2="80" />
      
      <line x1="10" y1="50" x2="20" y2="42" />
      <line x1="10" y1="50" x2="20" y2="58" />
      <line x1="90" y1="50" x2="80" y2="42" />
      <line x1="90" y1="50" x2="80" y2="58" />
    </svg>
  );
}

export function ChristmasLightsIcon({ className = "w-4 h-4", color = "#FF0000" }: { className?: string; color?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 20 30" 
      className={className}
      fill="none"
    >
      {/* Wire */}
      <line x1="10" y1="0" x2="10" y2="10" stroke="#333" strokeWidth="1" />
      
      {/* Bulb */}
      <ellipse cx="10" cy="18" rx="6" ry="8" fill={color} opacity="0.9" />
      
      {/* Bulb cap */}
      <rect x="7" y="10" width="6" height="4" fill="#888" rx="1" />
      
      {/* Shine effect */}
      <ellipse cx="8" cy="16" rx="2" ry="3" fill="white" opacity="0.4" />
    </svg>
  );
}

