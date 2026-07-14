import React, { useRef, useEffect } from 'react';

export default function SeatingChart({ aircraftType, assignedSeats = [] }) {
  const isATR = aircraftType === 'ATR';
  const rows = isATR ? 18 : 32;
  const leftSeats = isATR ? ['A', 'C'] : ['A', 'B', 'C'];
  const rightSeats = isATR ? ['D', 'F'] : ['D', 'E', 'F'];
  
  const scrollContainerRef = useRef(null);

  // Auto-scroll to the first assigned seat if available to give a premium UX feel
  useEffect(() => {
    if (assignedSeats.length > 0 && scrollContainerRef.current) {
      // Find the first assigned seat's row number
      const firstSeat = assignedSeats[0];
      const rowNum = parseInt(firstSeat, 10);
      if (!isNaN(rowNum)) {
        const rowElement = document.getElementById(`seat-row-${rowNum}`);
        if (rowElement) {
          rowElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }
  }, [assignedSeats]);

  const renderSeat = (rowNum, seatLetter) => {
    const seatId = `${rowNum}${seatLetter}`;
    const isAssigned = assignedSeats.includes(seatId);

    return (
      <div
        key={seatId}
        className={`
          relative w-8 h-8 rounded-md flex items-center justify-center text-xs font-semibold
          transition-all duration-500 cursor-default select-none
          ${isAssigned 
            ? 'bg-gradient-to-br from-sky-400 via-sky-500 to-sky-600 text-white shadow-lg shadow-sky-500/30 ring-2 ring-sky-300 scale-110 animate-bounce' 
            : 'bg-sky-50/40 hover:bg-sky-100/60 text-sky-700 border border-sky-100/60'
          }
        `}
        title={`Seat ${seatId}`}
      >
        {isAssigned ? (
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
          </span>
        ) : (
          seatLetter
        )}
      </div>
    );
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Legend */}
      <div className="flex gap-6 mb-6 text-sm text-slate-500 font-medium">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-sky-50/40 border border-sky-100/60"></div>
          <span>Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-gradient-to-br from-sky-400 to-sky-600 shadow-md"></div>
          <span>Assigned Winner</span>
        </div>
      </div>

      {/* Airplane Silhouette Wrapper */}
      <div className="relative w-full max-w-[440px] flex flex-col items-center overflow-visible py-4">
        
        {/* SVG definitions for gradients / shadows */}
        <svg className="absolute w-0 h-0" width="0" height="0">
          <defs>
            <linearGradient id="wingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="50%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>
            <filter id="dropShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0ea5e9" floodOpacity="0.15" />
            </filter>
          </defs>
        </svg>

        {/* Left Wing (Absolute relative to Wrapper) */}
        <svg className="absolute left-[10px] top-[140px] w-[100px] h-[160px] drop-shadow-md z-0" viewBox="0 0 100 160" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Left Wing body - swept back */}
          <path d="M100 40 L0 100 C-5 103, -5 112, 5 115 L100 95 Z" fill="url(#wingGrad)" stroke="#93c5fd" strokeWidth="1" />
          {/* Jet Engine */}
          <rect x="45" y="65" width="20" height="38" rx="8" fill="#ffffff" stroke="#bae6fd" strokeWidth="1" />
          <ellipse cx="55" cy="65" rx="10" ry="3" fill="#0ea5e9" opacity="0.6" />
          <path d="M47 103 L49 110 L61 110 L63 103 Z" fill="#64748b" />
        </svg>

        {/* Right Wing (Absolute relative to Wrapper) */}
        <svg className="absolute right-[10px] top-[140px] w-[100px] h-[160px] drop-shadow-md z-0" viewBox="0 0 100 160" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Right Wing body - swept back (mirrored) */}
          <path d="M0 40 L100 100 C105 103, 105 112, 95 115 L0 95 Z" fill="url(#wingGrad)" stroke="#93c5fd" strokeWidth="1" />
          {/* Jet Engine */}
          <rect x="35" y="65" width="20" height="38" rx="8" fill="#ffffff" stroke="#bae6fd" strokeWidth="1" />
          <ellipse cx="45" cy="65" rx="10" ry="3" fill="#0ea5e9" opacity="0.6" />
          <path d="M37 103 L39 110 L51 110 L53 103 Z" fill="#64748b" />
        </svg>

        {/* Main Fuselage (Cockpit + Cabin + Tail) */}
        <div className="w-[280px] flex flex-col items-center overflow-visible z-10">
          
          {/* Fuselage Header (Cockpit) */}
          <div className="w-full h-20 bg-gradient-to-b from-sky-100 via-sky-50 to-white rounded-t-[120px] border-t-2 border-x border-sky-200/50 flex flex-col items-center justify-end pb-3 relative shadow-[0_-5px_15px_-5px_rgba(14,165,233,0.1)]">
            
            {/* Cockpit Windshield */}
            <svg className="absolute top-4 w-[110px] h-[35px]" viewBox="0 0 110 35" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Left window */}
              <path d="M15 25 L50 25 L53 8 L22 13 Z" fill="#e0f2fe" stroke="#0ea5e9" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M22 13 L50 25" stroke="#bae6fd" strokeWidth="1" />
              {/* Right window */}
              <path d="M95 25 L60 25 L57 8 L88 13 Z" fill="#e0f2fe" stroke="#0ea5e9" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M88 13 L60 25" stroke="#bae6fd" strokeWidth="1" />
            </svg>
            
            <div className="w-10 h-5 bg-white rounded border border-sky-200/50 flex items-center justify-center shadow-sm z-10">
              <span className="text-[9px] text-sky-600 font-bold uppercase tracking-wider">PILOT</span>
            </div>
          </div>

          {/* Cabin Seating Area (Scrollable) */}
          <div 
            ref={scrollContainerRef}
            className="w-full max-h-[380px] overflow-y-auto px-2 py-6 bg-white border-x border-sky-100/50 space-y-3 scroll-smooth shadow-[inset_0_0_20px_rgba(14,165,233,0.02)]"
          >
            {Array.from({ length: rows }, (_, i) => {
              const rowNum = i + 1;
              return (
                <div 
                  id={`seat-row-${rowNum}`}
                  key={rowNum} 
                  className="flex items-center justify-between hover:bg-sky-50/30 px-1 py-1 rounded transition-colors"
                >
                  {/* Left Passenger Window */}
                  <div className="w-2.5 h-4 rounded-full border border-sky-200/50 bg-sky-50/50 shadow-inner flex-shrink-0" title="Cabin Window"></div>

                  {/* Left Side Seats */}
                  <div className="flex gap-1.5 ml-1">
                    {leftSeats.map(letter => renderSeat(rowNum, letter))}
                  </div>

                  {/* Aisle Row Indicator */}
                  <div className="text-[10px] font-bold text-sky-400/80 w-6 text-center select-none">
                    {rowNum}
                  </div>

                  {/* Right Side Seats */}
                  <div className="flex gap-1.5 mr-1">
                    {rightSeats.map(letter => renderSeat(rowNum, letter))}
                  </div>

                  {/* Right Passenger Window */}
                  <div className="w-2.5 h-4 rounded-full border border-sky-200/50 bg-sky-50/50 shadow-inner flex-shrink-0" title="Cabin Window"></div>
                </div>
              );
            })}
          </div>

          {/* Fuselage Tail */}
          <div className="w-full h-16 bg-gradient-to-t from-sky-100 via-sky-50 to-white rounded-b-[60px] border-b-2 border-x border-sky-200/40 flex items-center justify-center relative shadow-[0_5px_15px_-5px_rgba(14,165,233,0.1)]">
            <div className="text-[10px] text-sky-600/80 font-bold tracking-widest uppercase z-10">EXIT</div>
            
            {/* Left Tail Stabilizer */}
            <svg className="absolute left-[-45px] bottom-2 w-[50px] h-[40px] drop-shadow-sm" viewBox="0 0 50 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M50 15 L5 30 C 0 32, 0 35, 5 35 L50 25 Z" fill="url(#wingGrad)" stroke="#bae6fd" strokeWidth="1" />
            </svg>
            {/* Right Tail Stabilizer */}
            <svg className="absolute right-[-45px] bottom-2 w-[50px] h-[40px] drop-shadow-sm" viewBox="0 0 50 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 15 L45 30 C 50 32, 50 35, 45 35 L0 25 Z" fill="url(#wingGrad)" stroke="#bae6fd" strokeWidth="1" />
            </svg>
          </div>

        </div>
      </div>

      <div className="text-xs text-slate-400 mt-3 italic">
        {aircraftType} seating configuration: {rows} rows, {isATR ? '4' : '6'} seats per row.
      </div>
    </div>
  );
}
