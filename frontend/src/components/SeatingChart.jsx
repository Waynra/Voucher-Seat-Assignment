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
            ? 'bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/40 ring-2 ring-purple-300 scale-110 animate-bounce' 
            : 'bg-slate-800/40 hover:bg-slate-700/50 text-slate-400 border border-slate-700/50'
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
      <div className="flex gap-6 mb-6 text-sm text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-slate-800/40 border border-slate-700/50"></div>
          <span>Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-gradient-to-br from-indigo-500 to-pink-500 shadow-md"></div>
          <span>Assigned Winner</span>
        </div>
      </div>

      {/* Airplane Layout */}
      <div className="w-full max-w-[340px] bg-slate-900/20 rounded-3xl border border-slate-800/60 p-4 relative overflow-hidden">
        {/* Fuselage Header (Cockpit) */}
        <div className="w-full h-16 bg-gradient-to-b from-slate-800 to-slate-900/60 rounded-t-[100px] border-t-2 border-x border-slate-700/40 flex flex-col items-center justify-end pb-3 relative">
          <div className="w-10 h-6 bg-slate-950/80 rounded-t-xl border border-slate-700/30 flex items-center justify-center">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">PILOT</span>
          </div>
          {/* Wings indicator */}
          <div className="absolute left-[-20px] bottom-0 w-5 h-8 bg-slate-800 rounded-l-md border-y border-l border-slate-700/50"></div>
          <div className="absolute right-[-20px] bottom-0 w-5 h-8 bg-slate-800 rounded-r-md border-y border-r border-slate-700/50"></div>
        </div>

        {/* Cabin Seating Area (Scrollable) */}
        <div 
          ref={scrollContainerRef}
          className="w-full max-h-[380px] overflow-y-auto px-4 py-6 bg-slate-950/30 border-x border-slate-850/30 space-y-3 scroll-smooth"
        >
          {Array.from({ length: rows }, (_, i) => {
            const rowNum = i + 1;
            return (
              <div 
                id={`seat-row-${rowNum}`}
                key={rowNum} 
                className="flex items-center justify-between hover:bg-slate-900/10 py-1 rounded transition-colors"
              >
                {/* Left Side Seats */}
                <div className="flex gap-2">
                  {leftSeats.map(letter => renderSeat(rowNum, letter))}
                </div>

                {/* Aisle Row Indicator */}
                <div className="text-[10px] font-bold text-slate-500 w-6 text-center select-none">
                  {rowNum}
                </div>

                {/* Right Side Seats */}
                <div className="flex gap-2">
                  {rightSeats.map(letter => renderSeat(rowNum, letter))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Fuselage Tail */}
        <div className="w-full h-12 bg-gradient-to-t from-slate-800 to-slate-900/60 rounded-b-[40px] border-b border-x border-slate-700/40 flex items-center justify-center">
          <div className="text-[10px] text-slate-500 font-semibold tracking-widest uppercase">EXIT</div>
        </div>
      </div>

      <div className="text-xs text-slate-500 mt-3 italic">
        {aircraftType} seating configuration: {rows} rows, {isATR ? '4' : '6'} seats per row.
      </div>
    </div>
  );
}
