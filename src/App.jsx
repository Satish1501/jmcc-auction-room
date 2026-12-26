// ... existing code ...
  // Optional Supabase persistence for users (no reset across refreshes/devices)
  const getEnv = (key) => {
    try {
      return typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env[key] || '' : '';
    } catch {
      return '';
    }
  };
  const supabaseUrl = getEnv('VITE_SUPABASE_URL').replace(/\/+$/, '');
  const supabaseAnonKey = getEnv('VITE_SUPABASE_ANON_KEY');
  const hasSupabase = Boolean(supabaseUrl && supabaseAnonKey);
  const [dbStatus, setDbStatus] = useState(hasSupabase ? 'checking' : 'disconnected');

  useEffect(() => {
    if (!hasSupabase) {
      setDbStatus('disconnected');
      return;
    }
    let active = true;
    (async () => {
      try {
        const res = await fetch(`${supabaseUrl}/rest/v1/app_users?select=*`, {
          headers: {
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${supabaseAnonKey}`,
          },
        });
        if (!res.ok) {
          const errText = await res.text();
          console.error('Supabase fetch error:', res.status, errText);
          if (active) setDbStatus(`error-${res.status}`);
          return;
        }
        const rows = await res.json();
        if (active) setDbStatus('connected');
        if (active && Array.isArray(rows) && rows.length > 0) {
          const mapped = rows.map((r) => ({
            id: r.id,
            name: r.name || '',
            mobile: r.mobile || '',
            username: r.username,
            password: r.password,
            email: r.email || '',
            role: r.role || 'owner',
            active: r.active !== false,
            ownerTeamId: r.owner_team_id ?? null,
          }));
          const hasAdmin = mapped.some((u) => u.username === 'JMCC');
          const mergedUsers = hasAdmin ? mapped : [...INITIAL_USERS, ...mapped];
          setUsers(mergedUsers);
          setCurrentUser((prev) => {
            if (!prev) return prev;
            const latest = mergedUsers.find((u) => u.id === prev.id || u.username === prev.username);
            return latest && latest.active ? latest : prev;
          });
        }
      } catch (err) {
        console.error('Supabase connection failed:', err);
        if (active) setDbStatus('error');
      }
    })();
    return () => {
      active = false;
    };
  }, [hasSupabase, supabaseUrl, supabaseAnonKey]);

  const persistUserToSupabase = async (userObj) => {
// ... existing code ...
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActivePage('home')}
              className="flex items-center gap-2.5 text-left"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <Gavel size={18} className="text-slate-950" />
              </div>
              <div>
                <p className="text-sm font-black tracking-tight text-white leading-none">JMCC Auction Room</p>
                <p className="text-[10px] text-emerald-400 font-semibold leading-tight">Joseph Memorial Cricket Club</p>
              </div>
            </button>
            <span
              className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                dbStatus === 'connected'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                  : dbStatus === 'checking'
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                  : 'bg-rose-500/15 text-rose-300 border-rose-500/40'
              }`}
            >
              {dbStatus === 'connected'
                ? '● DB Connected'
                : dbStatus === 'checking'
                ? '● Checking DB...'
                : dbStatus === 'disconnected'
                ? '● DB Keys Missing'
                : `● DB Error (${dbStatus})`}
            </span>
          </div>

          <nav className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-end">
// ... existing code ...
              <span className="text-xs font-bold text-slate-400">
                Signed in as <span className="text-emerald-400">{currentUser.username}</span>
                <span
                  className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    dbStatus === 'connected'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : dbStatus === 'checking'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  {dbStatus === 'connected'
                    ? '● DB Connected'
                    : dbStatus === 'checking'
                    ? '● Checking DB...'
                    : dbStatus === 'disconnected'
                    ? '● DB Keys Missing'
                    : `● DB Error (${dbStatus})`}
                </span>
              </span>
            </div>
// ... existing code ...
