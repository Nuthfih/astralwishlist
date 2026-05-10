import { useState, useEffect } from 'react';

// --- MOCK DATA ---
// Simulasi API response untuk banner yang sedang aktif hari ini
const ACTIVE_BANNERS = ['Yao Guang', 'Topaz & Numby'];

// Simulasi database karakter Honkai Star Rail
const HSR_CHARACTERS = [
  'Yao Guang', 'Silver Wolf', 'Sparkle', 'Huohuo', 'Aventurine', 
  'Dr. Ratio', 'Jing Yuan', 'Luocha', 'Ruan Mei', 'Kafka', 'Black Swan'
];

export default function AstralWishlistApp() {
  const [wishlist, setWishlist] = useState(['Silver Wolf', 'Aventurine']);
  const [selectedChar, setSelectedChar] = useState('');
  const [notifications, setNotifications] = useState(/** @type {string[]} */ ([]));

  // Mengecek apakah ada karakter di wishlist yang sedang rate-up
  useEffect(() => {
    const alerts = wishlist.filter(char => ACTIVE_BANNERS.includes(char));
    setNotifications(alerts);
  }, [wishlist]);

  const handleAddWishlist = (e) => {
    e.preventDefault();
    if (selectedChar && !wishlist.includes(selectedChar)) {
      setWishlist([...wishlist, selectedChar]);
      setSelectedChar('');
    }
  };

  const handleRemoveWishlist = (charToRemove) => {
    setWishlist(wishlist.filter(char => char !== charToRemove));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans p-6">
      {/* Header Ala Prydwen */}
      <header className="max-w-4xl mx-auto border-b border-slate-800 pb-6 mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <span className="text-amber-500">✦</span> Astral Tracker
        </h1>
        <p className="text-slate-400 mt-2 text-sm">
          Pantau re-run karakter Honkai: Star Rail. Jangan buang resource untuk "membangun pity".
        </p>
      </header>

      <main className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Column: Form & Info */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-lg shadow-lg">
            <h2 className="text-lg font-semibold text-white mb-4 border-b border-slate-800 pb-2">Tambah Wishlist</h2>
            <form onSubmit={handleAddWishlist} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Pilih Karakter</label>
                <select 
                  value={selectedChar} 
                  onChange={(e) => setSelectedChar(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                >
                  <option value="" disabled>-- Pilih Karakter HSR --</option>
                  {HSR_CHARACTERS.map(char => (
                    <option key={char} value={char}>{char}</option>
                  ))}
                </select>
              </div>
              <button 
                type="submit" 
                disabled={!selectedChar}
                className="w-full bg-slate-100 text-slate-900 font-semibold text-sm py-2 px-4 rounded hover:bg-amber-400 hover:text-slate-950 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                + Masukkan ke Wishlist
              </button>
            </form>
          </div>

          {/* Active Banner Info */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-lg shadow-lg">
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Banner Aktif (Server Asia)</h2>
            <ul className="space-y-2">
              {ACTIVE_BANNERS.map(banner => (
                <li key={banner} className="flex items-center gap-2 text-sm font-medium text-white">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span> {banner}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column: Wishlist & Notifications */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Notification Banner */}
          {notifications.length > 0 && (
            <div className="bg-amber-500/10 border border-amber-500/50 p-4 rounded-lg flex items-start gap-4 animate-pulse-slow">
              <div className="bg-amber-500 text-slate-950 p-2 rounded-full mt-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
              </div>
              <div>
                <h3 className="text-amber-500 font-bold">Waktunya Gacha!</h3>
                <p className="text-sm text-slate-300 mt-1">
                  Karakter incaranmu sedang rate-up: <strong className="text-white">{notifications.join(', ')}</strong>. Segera login dan habiskan Stellar Jade-mu!
                </p>
              </div>
            </div>
          )}

          {/* Wishlist Grid */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg shadow-lg">
            <h2 className="text-lg font-semibold text-white mb-4 border-b border-slate-800 pb-2">Target Operasi (Wishlist)</h2>
            
            {wishlist.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-sm">
                Belum ada karakter di wishlist. Mulai menabung dari sekarang.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {wishlist.map(char => {
                  const isActive = ACTIVE_BANNERS.includes(char);
                  return (
                    <div 
                      key={char} 
                      className={`flex items-center justify-between p-4 rounded border transition-all ${
                        isActive 
                        ? 'bg-amber-500/5 border-amber-500/50' 
                        : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-slate-100">{char}</div>
                        <div className={`text-xs mt-1 ${isActive ? 'text-amber-500 font-bold' : 'text-slate-500'}`}>
                          {isActive ? 'STATUS: ON BANNER' : 'STATUS: MENUNGGU'}
                        </div>
                      </div>
                      <button 
                        onClick={() => handleRemoveWishlist(char)}
                        className="text-slate-500 hover:text-red-400 transition-colors"
                        title="Hapus dari wishlist"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}