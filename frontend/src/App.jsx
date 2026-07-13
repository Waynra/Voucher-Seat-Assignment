import React, { useState } from 'react';
import SeatingChart from './components/SeatingChart';

// Base API URL for Laravel backend
const API_BASE_URL = 'http://localhost:8000/api';

export default function App() {
  const [formData, setFormData] = useState({
    crewName: '',
    crewId: '',
    flightNumber: '',
    flightDate: '',
    aircraftType: 'Airbus 320'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [assignedSeats, setAssignedSeats] = useState([]);
  const [lastAssignedInfo, setLastAssignedInfo] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear previous errors when editing
    setError('');
  };

  // Convert YYYY-MM-DD to DD-MM-YYYY for UI display
  const formatDateToDisplay = (dateString) => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-');
    return `${day}-${month}-${year}`;
  };

  const handleGenerateVouchers = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setSuccess(false);

    const { crewName, crewId, flightNumber, flightDate, aircraftType } = formData;

    // Simple client-side validation check
    if (!crewName || !crewId || !flightNumber || !flightDate || !aircraftType) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }

    try {
      // 1. Call POST /api/check
      const checkRes = await fetch(`${API_BASE_URL}/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flightNumber: flightNumber.trim().toUpperCase(),
          date: flightDate // YYYY-MM-DD format
        })
      });

      if (!checkRes.ok) {
        throw new Error('Failed to validate flight information.');
      }

      const checkData = await checkRes.json();

      // 2. If vouchers already exist, display error message
      if (checkData.exists) {
        setError(`Vouchers have already been generated for flight ${flightNumber.toUpperCase()} on ${formatDateToDisplay(flightDate)}.`);
        setLoading(false);
        return;
      }

      // 3. If vouchers do not exist, call POST /api/generate
      const generateRes = await fetch(`${API_BASE_URL}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: crewName,
          id: crewId,
          flightNumber: flightNumber.trim().toUpperCase(),
          date: flightDate,
          aircraft: aircraftType
        })
      });

      const generateData = await generateRes.json();

      if (!generateRes.ok) {
        // Validation errors or db constraints caught
        throw new Error(generateData.message || 'An error occurred during seat generation.');
      }

      if (generateData.success) {
        setAssignedSeats(generateData.seats);
        setLastAssignedInfo({
          crewName,
          crewId,
          flightNumber: flightNumber.trim().toUpperCase(),
          flightDate,
          aircraftType
        });
        setSuccess(true);
      }
    } catch (err) {
      setError(err.message || 'Failed to connect to the server. Make sure the Laravel API is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
      {/* Header */}
      <header className="w-full bg-slate-900/60 backdrop-blur-md border-b border-slate-800/80 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-white">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
            </svg>
          </div>
          <div>
            <h1 className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">SkyVoucher</h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Promotion Assign Engine</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs bg-slate-800/50 border border-slate-700/50 px-3 py-1.5 rounded-full text-slate-300">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>System Active</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form */}
        <section className="lg:col-span-5 space-y-6">
          <div className="glass-card p-6 md:p-8 rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl"></div>
            
            <h2 className="text-xl font-bold text-slate-100 mb-6 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-indigo-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
              </svg>
              Flight & Crew Details
            </h2>

            <form onSubmit={handleGenerateVouchers} className="space-y-5">
              {/* Crew Name */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5" htmlFor="crewName">Crew Name *</label>
                <input
                  id="crewName"
                  name="crewName"
                  type="text"
                  required
                  placeholder="e.g. Sarah Connor"
                  value={formData.crewName}
                  onChange={handleInputChange}
                  className="glass-input w-full"
                />
              </div>

              {/* Crew ID */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5" htmlFor="crewId">Crew ID *</label>
                <input
                  id="crewId"
                  name="crewId"
                  type="text"
                  required
                  placeholder="e.g. CRW-98123"
                  value={formData.crewId}
                  onChange={handleInputChange}
                  className="glass-input w-full"
                />
              </div>

              {/* Flight Number & Date Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5" htmlFor="flightNumber">Flight Number *</label>
                  <input
                    id="flightNumber"
                    name="flightNumber"
                    type="text"
                    required
                    placeholder="e.g. GA102"
                    value={formData.flightNumber}
                    onChange={handleInputChange}
                    className="glass-input w-full uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5" htmlFor="flightDate">
                    Flight Date * <span className="text-[10px] lowercase text-slate-500">(DD-MM-YYYY)</span>
                  </label>
                  <input
                    id="flightDate"
                    name="flightDate"
                    type="date"
                    required
                    value={formData.flightDate}
                    onChange={handleInputChange}
                    className="glass-input w-full text-slate-200"
                  />
                  {formData.flightDate && (
                    <span className="text-[10px] text-indigo-400 block mt-1.5 font-medium">
                      Formatted: {formatDateToDisplay(formData.flightDate)}
                    </span>
                  )}
                </div>
              </div>

              {/* Aircraft Type Dropdown */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5" htmlFor="aircraftType">Aircraft Type *</label>
                <select
                  id="aircraftType"
                  name="aircraftType"
                  value={formData.aircraftType}
                  onChange={handleInputChange}
                  className="glass-input w-full appearance-none cursor-pointer"
                >
                  <option value="ATR" className="bg-slate-900">ATR</option>
                  <option value="Airbus 320" className="bg-slate-900">Airbus 320</option>
                  <option value="Boeing 737 Max" className="bg-slate-900">Boeing 737 Max</option>
                </select>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className={`
                  w-full mt-4 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-pink-600
                  text-white font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all duration-150
                  flex items-center justify-center gap-2
                  ${loading ? 'opacity-70 cursor-not-allowed' : ''}
                `}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Validating & Generating...
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.042 9.152c.582.448 1.148.89 1.676 1.345m-1.676-1.345c-.58-.447-1.133-.872-1.63-1.268m1.63 1.268c.418-.32.793-.605 1.105-.853m-1.105.853c-.417.32-.782.6-1.077.832m1.077-.832L17.75 6.75M12 6.75l-4.5 4.5m0-4.5l4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Generate Vouchers
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Alert messages */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex gap-3 text-red-300 items-start shadow-md animate-fade-in">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 flex-shrink-0 mt-0.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
              <div>
                <h4 className="font-bold text-sm">Action Failed</h4>
                <p className="text-xs text-red-300/95 mt-0.5">{error}</p>
              </div>
            </div>
          )}
        </section>

        {/* Right Column: Visualization & Results */}
        <section className="lg:col-span-7 space-y-8">
          {success && lastAssignedInfo && (
            <div className="space-y-6 animate-scale-in">
              {/* Seat Boarding Tickets Layout */}
              <div>
                <h3 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-pink-400">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M6 6h10.5a2.25 2.25 0 012.25 2.25v9a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 17.25v-9A2.25 2.25 0 016 6z" />
                  </svg>
                  Assigned Seat Tickets
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {assignedSeats.map((seat, index) => (
                    <div 
                      key={seat}
                      style={{ animationDelay: `${index * 150}ms` }}
                      className="glass-card ticket-edge rounded-xl overflow-hidden relative border-t-4 border-indigo-500 animate-slide-up"
                    >
                      {/* Ticket header */}
                      <div className="bg-slate-900/60 px-4 py-3 flex justify-between items-center border-b border-slate-800/40">
                        <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">BOARDING VOUCHER</span>
                        <span className="text-[10px] font-semibold text-slate-400">#{index + 1}</span>
                      </div>
                      
                      {/* Ticket Body */}
                      <div className="p-4 flex flex-col justify-between h-36">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">FLIGHT</span>
                            <div className="font-bold text-slate-200 text-sm leading-tight">{lastAssignedInfo.flightNumber}</div>
                          </div>
                          <div className="text-right">
                            <span className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">DATE</span>
                            <div className="font-semibold text-slate-200 text-xs leading-tight">{formatDateToDisplay(lastAssignedInfo.flightDate)}</div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-dashed border-slate-800/80 pt-3 mt-2">
                          <div>
                            <span className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">ASSIGNED SEAT</span>
                            <div className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-pink-400 leading-none mt-1">
                              {seat}
                            </div>
                          </div>
                          <div className="w-10 h-10 rounded-full bg-slate-950/40 border border-slate-800 flex items-center justify-center">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-pink-400/80">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Visual Seat Chart Panel */}
          <div className="glass-card p-6 md:p-8 rounded-2xl">
            <h3 className="text-lg font-bold text-slate-200 mb-6 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-indigo-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12.75 19.5v-.75a7.5 7.5 0 00-7.5-7.5H4.5m0-3h.75m0 3h.75m0 3h.75m0 3V18m0-9V5.25A2.25 2.25 0 016.75 3h10.5a2.25 2.25 0 012.25 2.25V9" />
              </svg>
              Seating Chart Visualizer
            </h3>

            <SeatingChart 
              aircraftType={formData.aircraftType} 
              assignedSeats={assignedSeats} 
            />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full text-center py-6 border-t border-slate-900 bg-slate-950 text-xs text-slate-500">
        © {new Date().getFullYear()} SkyVoucher. Powered by React + PHP Laravel.
      </footer>
    </div>
  );
}
