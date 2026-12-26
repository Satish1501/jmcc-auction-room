import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Gavel,
  Users,
  Trophy,
  Shield,
  LogIn,
  LogOut,
  Plus,
  UserPlus,
  Lock,
  Unlock,
  Mail,
  ChevronDown,
  Wallet,
  Calendar,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Sparkles,
  Upload,
  SlidersHorizontal,
  Play,
  RotateCcw,
  Copy,
  Check,
  Share2,
  Tv,
  ExternalLink
} from 'lucide-react';

// Default administrator account (JMCC / JMCC) — not displayed on login UI
const INITIAL_USERS = [
  {
    id: 'u-admin',
    name: 'JMCC Administrator',
    mobile: '',
    username: 'JMCC',
    password: 'JMCC',
    email: 'jerry.satish@gmail.com',
    role: 'admin',
    active: true,
    ownerTeamId: null,
  },
];

const INITIAL_SEASONS = [
  {
    id: 's1',
    name: 'JMCC Premier League — Season 1',
    status: 'ACTIVE',
    createdAt: new Date().toLocaleDateString(),
  },
];

const INITIAL_TEAMS = [
  {
    id: 1,
    seasonId: 's1',
    name: 'St. Joseph Strikers',
    shortName: 'SJS',
    color: 'bg-emerald-600',
    initialBudget: 100000,
    budget: 100000,
    logo: '',
    squad: [],
  },
  {
    id: 2,
    seasonId: 's1',
    name: 'Memorial Mavericks',
    shortName: 'MMV',
    color: 'bg-blue-600',
    initialBudget: 100000,
    budget: 100000,
    logo: '',
    squad: [],
  },
  {
    id: 3,
    seasonId: 's1',
    name: 'JMCC Royals',
    shortName: 'JCR',
    color: 'bg-amber-600',
    initialBudget: 100000,
    budget: 100000,
    logo: '',
    squad: [],
  },
];

const INITIAL_PLAYERS = [
  { id: 101, seasonId: 's1', name: 'Rohan Sharma', role: 'Batsman', photo: '', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 102, seasonId: 's1', name: 'Daniel Pinto', role: 'All-Rounder', photo: '', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 103, seasonId: 's1', name: 'Arjun Nair', role: 'Bowler', photo: '', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 104, seasonId: 's1', name: 'Kevin Dsouza', role: 'Wicket-Keeper', photo: '', status: 'available', soldTo: null, soldPrice: 0 },
];

const ROLES = ['Batsman', 'Bowler', 'All-Rounder', 'Wicket-Keeper'];
const TEAM_COLORS = ['bg-emerald-600', 'bg-blue-600', 'bg-amber-600', 'bg-rose-600', 'bg-purple-600', 'bg-cyan-600'];

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected render error' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-slate-900 border border-rose-500/40 rounded-2xl p-6 space-y-3">
            <h2 className="text-lg font-black text-rose-300">Unable to display JMCC Auction Room</h2>
            <p className="text-xs text-slate-300 font-mono break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs"
            >
              Retry Render
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <JmccAuctionApp />
    </ErrorBoundary>
  );
}

function JmccAuctionApp() {
  // Navigation & Auth
  const [activePage, setActivePage] = useState('home'); // 'home' | 'login' | 'register' | 'auction' | 'owners' | 'owner-detail' | 'owners-wallets-public' | 'projector'
  const [publicLinkMode, setPublicLinkMode] = useState(null); // 'register' | 'owners-wallets' | 'projector' | null
  const [users, setUsers] = useState(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = window.localStorage.getItem('jmcc_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  // Admin: Create / Edit User Modal
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    mobile: '',
    username: '',
    password: '',
    email: '',
    role: 'owner',
  });
  const [mailStatus, setMailStatus] = useState('');
  const [copiedUsers, setCopiedUsers] = useState(false);

  // Seasons
  const [seasons, setSeasons] = useState(INITIAL_SEASONS);
  const [activeSeasonId, setActiveSeasonId] = useState('s1');
  const [showSeasonModal, setShowSeasonModal] = useState(false);
  const [newSeasonName, setNewSeasonName] = useState('');

  // Currency & Purse Scale
  const [currencyMode, setCurrencyMode] = useState('INR'); // 'INR' | 'PTS' | 'CR'
  const [purseScale, setPurseScale] = useState('K'); // 'H' | 'K' | 'L' | 'Cr'

  // Core Auction State
  const [auctionTab, setAuctionTab] = useState('my-auction'); // 'my-auction' | 'setup' | 'live'
  const [myAuctionView, setMyAuctionView] = useState('all'); // 'all' | 'players' | 'teams'
  const [myAuctionDropdownOpen, setMyAuctionDropdownOpen] = useState(false);
  const [teams, setTeams] = useState(INITIAL_TEAMS);
  const [players, setPlayers] = useState(INITIAL_PLAYERS);

  // Setup Forms
  const [newTeam, setNewTeam] = useState({ name: '', shortName: '', budget: 100000, photo: '' });
  const [newPlayer, setNewPlayer] = useState({ name: '', role: 'Batsman', photo: '' });

  // Live Auction State
  const [currentPlayerId, setCurrentPlayerId] = useState(101);
  const [bidAmount, setBidAmount] = useState(5000);
  const [bidSlabs, setBidSlabs] = useState([
    { id: 'slab-1', upTo: 10000, step: 1000 },
    { id: 'slab-2', upTo: 30000, step: 2000 },
    { id: 'slab-3', upTo: null, step: 4000 },
  ]);
  const [newSlab, setNewSlab] = useState({ upTo: '', step: 5000 });
  const [selectedTeamId, setSelectedTeamId] = useState(1);
  const [roleFilter, setRoleFilter] = useState('All');
  const [auctionStamp, setAuctionStamp] = useState(null); // { type: 'sold'|'unsold', playerName, teamName, price }
  const stampTimerRef = useRef(null);

  // Owner Detail View
  const [selectedOwnerTeamId, setSelectedOwnerTeamId] = useState(null);

  // Public Player Registration
  const [regForm, setRegForm] = useState({ name: '', role: 'Batsman', mobile: '', photo: '' });
  const [regSuccess, setRegSuccess] = useState('');

  // Toast / Inline Notice
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  useEffect(() => {
    try {
      if (currentUser) {
        window.localStorage.setItem('jmcc_current_user', JSON.stringify(currentUser));
      } else {
        window.localStorage.removeItem('jmcc_current_user');
      }
    } catch {
      // Ignore storage errors
    }
  }, [currentUser]);

  useEffect(() => {
    return () => {
      if (stampTimerRef.current) clearTimeout(stampTimerRef.current);
    };
  }, []);

  // Read shared link query params on load (?season=...&view=register|owners-wallets|projector)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const seasonParam = params.get('season');
      const viewParam = params.get('view');
      if (seasonParam && seasons.some((s) => s.id === seasonParam)) {
        setActiveSeasonId(seasonParam);
      }
      if (viewParam === 'register') {
        setPublicLinkMode('register');
        setActivePage('register');
      } else if (viewParam === 'owners-wallets') {
        setPublicLinkMode('owners-wallets');
        setActivePage('owners-wallets-public');
      } else if (viewParam === 'projector') {
        setPublicLinkMode('projector');
        setActivePage('projector');
      }
    } catch {
      // Ignore URL parse errors in sandboxed frames
    }
  }, []);

  const buildShareLink = (view) => {
    try {
      const base = `${window.location.origin}${window.location.pathname}`;
      return `${base}?season=${encodeURIComponent(activeSeason?.id || 's1')}&view=${encodeURIComponent(view)}`;
    } catch {
      return `?season=${encodeURIComponent(activeSeason?.id || 's1')}&view=${encodeURIComponent(view)}`;
    }
  };

  const copyShareLink = async (view, label) => {
    const link = buildShareLink(view);
    try {
      await navigator.clipboard.writeText(link);
      showToast(`${label} link copied!`);
    } catch {
      showToast(`Link ready: ${link}`);
    }
  };

  const activeSeason = useMemo(
    () => seasons.find((s) => s.id === activeSeasonId) || seasons[0],
    [seasons, activeSeasonId]
  );

  const seasonTeams = useMemo(
    () => teams.filter((t) => t.seasonId === activeSeason?.id),
    [teams, activeSeason]
  );

  const seasonPlayers = useMemo(
    () => players.filter((p) => p.seasonId === activeSeason?.id),
    [players, activeSeason]
  );

  const currentPlayer = useMemo(
    () => seasonPlayers.find((p) => p.id === currentPlayerId) || seasonPlayers.find((p) => p.status === 'available') || seasonPlayers[0] || null,
    [seasonPlayers, currentPlayerId]
  );

  const selectedOwnerTeam = useMemo(
    () => seasonTeams.find((t) => t.id === selectedOwnerTeamId) || seasonTeams[0] || null,
    [seasonTeams, selectedOwnerTeamId]
  );

  const filteredQueue = useMemo(() => {
    if (roleFilter === 'All') return seasonPlayers;
    return seasonPlayers.filter((p) => p.role === roleFilter);
  }, [seasonPlayers, roleFilter]);

  const fmt = (val) => {
    const num = Number(val) || 0;
    const prefix = currencyMode === 'INR' ? '₹' : '';
    const suffix = currencyMode === 'PTS' ? ' Pts' : currencyMode === 'CR' ? ' Cr' : '';
    if (purseScale === 'Cr') return `${prefix}${(num / 10000000).toFixed(2)}Cr${suffix}`;
    if (purseScale === 'L') return `${prefix}${(num / 100000).toFixed(2)}L${suffix}`;
    if (purseScale === 'K') return `${prefix}${(num / 1000).toFixed(1)}K${suffix}`;
    return `${prefix}${num.toLocaleString('en-IN')}${suffix}`;
  };

  const readImageFile = (file, cb) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => cb(reader.result);
    reader.readAsDataURL(file);
  };

  const handlePlayerPhotoUpload = (e) => {
    const file = e.target.files?.[0];
    readImageFile(file, (dataUrl) => setNewPlayer((prev) => ({ ...prev, photo: dataUrl })));
  };

  const handleTeamPhotoUpload = (e) => {
    const file = e.target.files?.[0];
    readImageFile(file, (dataUrl) => setNewTeam((prev) => ({ ...prev, photo: dataUrl })));
  };

  const handleRegPhotoUpload = (e) => {
    const file = e.target.files?.[0];
    readImageFile(file, (dataUrl) => setRegForm((prev) => ({ ...prev, photo: dataUrl })));
  };

  const getSlabStepForBid = (amount) => {
    const current = Number(amount) || 0;
    const sorted = [...bidSlabs].sort((a, b) => (a.upTo ?? Infinity) - (b.upTo ?? Infinity));
    const matched = sorted.find((s) => s.upTo === null || current < Number(s.upTo));
    return Number(matched?.step) || 1000;
  };

  const handleApplySlabBid = () => {
    const current = Number(bidAmount) || 0;
    const step = getSlabStepForBid(current);
    setBidAmount(current + step);
  };

  const handleAddSlab = (e) => {
    e.preventDefault();
    const stepVal = Number(newSlab.step) || 0;
    if (stepVal <= 0) return;
    const upToVal = newSlab.upTo === '' ? null : Number(newSlab.upTo);
    setBidSlabs((prev) => [
      ...prev,
      { id: `slab-${Date.now()}`, upTo: upToVal, step: stepVal },
    ]);
    setNewSlab({ upTo: '', step: 5000 });
    showToast('Bidding slab rule added.');
  };

  const handleRemoveSlab = (slabId) => {
    setBidSlabs((prev) => (prev.length > 1 ? prev.filter((s) => s.id !== slabId) : prev));
  };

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
          setUsers(hasAdmin ? mapped : [...INITIAL_USERS, ...mapped]);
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
    if (!hasSupabase) {
      console.warn('Supabase env vars missing: VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY');
      return false;
    }
    try {
      const res = await fetch(`${supabaseUrl}/rest/v1/app_users`, {
        method: 'POST',
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify({
          id: userObj.id,
          name: userObj.name,
          mobile: userObj.mobile,
          username: userObj.username,
          password: userObj.password,
          email: userObj.email,
          role: userObj.role,
          active: userObj.active,
          owner_team_id: userObj.ownerTeamId,
        }),
      });
      if (!res.ok) {
        const errText = await res.text();
        console.error('Supabase save error:', res.status, errText);
        showToast(`DB Error ${res.status}: Check RLS / API Key`);
        return false;
      }
      setDbStatus('connected');
      return true;
    } catch (err) {
      console.error('Supabase save exception:', err);
      return false;
    }
  };

  const deleteUserFromSupabase = async (userId) => {
    if (!hasSupabase) return false;
    try {
      const res = await fetch(`${supabaseUrl}/rest/v1/app_users?id=eq.${encodeURIComponent(userId)}`, {
        method: 'DELETE',
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${supabaseAnonKey}`,
        },
      });
      return res.ok;
    } catch {
      return false;
    }
  };

  const buildUsersSummary = (list) =>
    list
      .map(
        (u, i) =>
          `${i + 1}. ${u.name || 'User'} | user: ${u.username} | pass: ${u.password} | mobile: ${u.mobile || '-'} | email: ${u.email || '-'} | role: ${u.role} | status: ${u.active ? 'OPEN' : 'LOCKED'}`
      )
      .join('\n');

  const sendUserListEmail = async (list, reason = 'Users list update') => {
    const summary = buildUsersSummary(list);
    try {
      await navigator.clipboard?.writeText(summary);
    } catch {
      // Ignore clipboard permission errors
    }

    const serviceId = getEnv('VITE_EMAILJS_SERVICE_ID');
    const templateId = getEnv('VITE_EMAILJS_TEMPLATE_ID');
    const publicKey = getEnv('VITE_EMAILJS_PUBLIC_KEY');

    if (serviceId && templateId && publicKey) {
      try {
        const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service_id: serviceId,
            template_id: templateId,
            user_id: publicKey,
            template_params: {
              to_email: 'jerry.satish@gmail.com',
              subject: `JMCC Auction Users List — ${reason}`,
              users_list: summary,
            },
          }),
        });
        if (res.ok) {
          setMailStatus(`Sent automatically to jerry.satish@gmail.com (${reason}).`);
          return;
        }
      } catch {
        // Fall through to mailto backup
      }
    }

    setMailStatus(`Users list copied (${reason}). Configure EmailJS for silent auto-send, or use Mail List.`);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const u = loginForm.username.trim();
    const p = loginForm.password;
    const found = users.find((acc) => acc.username.toLowerCase() === u.toLowerCase() && acc.password === p);
    if (!found) {
      setLoginError('Invalid username or password.');
      return;
    }
    if (!found.active) {
      setLoginError('This account is locked by the administrator.');
      return;
    }
    setCurrentUser(found);
    setLoginError('');
    setLoginForm({ username: '', password: '' });
    setActivePage('auction');
    showToast(`Welcome, ${found.name}!`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setShowSeasonModal(false);
    setShowCreateUserModal(false);
    setEditingUserId(null);
    setActivePage('home');
    showToast('Signed out.');
  };

  const handleCreateSeason = (e) => {
    e.preventDefault();
    if (!currentUser || !newSeasonName.trim()) return;
    const id = `s-${Date.now()}`;
    const created = {
      id,
      name: newSeasonName.trim(),
      status: 'ACTIVE',
      createdAt: new Date().toLocaleDateString(),
    };
    setSeasons((prev) => [...prev, created]);
    setActiveSeasonId(id);
    setNewSeasonName('');
    setShowSeasonModal(false);
    showToast(`Season "${created.name}" created.`);
  };

  const handlePublicRegister = (e) => {
    e.preventDefault();
    if (!regForm.name.trim()) return;
    const player = {
      id: Date.now(),
      seasonId: activeSeason.id,
      name: regForm.name.trim(),
      role: regForm.role,
      mobile: regForm.mobile.trim(),
      photo: regForm.photo || '',
      status: 'available',
      soldTo: null,
      soldPrice: 0,
    };
    setPlayers((prev) => [...prev, player]);
    setRegForm({ name: '', role: 'Batsman', mobile: '', photo: '' });
    setRegSuccess(`Registered ${player.name} for ${activeSeason.name}!`);
    showToast(`${player.name} added to auction pool.`);
  };

  const handleAddPlayer = (e) => {
    e.preventDefault();
    if (!newPlayer.name.trim()) return;
    const player = {
      id: Date.now(),
      seasonId: activeSeason.id,
      name: newPlayer.name.trim(),
      role: newPlayer.role,
      photo: newPlayer.photo || '',
      status: 'available',
      soldTo: null,
      soldPrice: 0,
    };
    setPlayers((prev) => [...prev, player]);
    setNewPlayer({ name: '', role: 'Batsman', photo: '' });
    showToast(`Player ${player.name} added.`);
  };

  const advanceToNextPlayer = (excludeId = null) => {
    const pool = seasonPlayers.filter((p) => p.id !== excludeId);
    const nextAvailable = pool.find((p) => p.status === 'available');
    if (nextAvailable) {
      setCurrentPlayerId(nextAvailable.id);
      setBidAmount(5000);
      return;
    }
    const nextAny = pool[0];
    if (nextAny) {
      setCurrentPlayerId(nextAny.id);
      setBidAmount(5000);
    }
  };

  const triggerStampHold = (stampPayload, finishedPlayerId) => {
    if (stampTimerRef.current) clearTimeout(stampTimerRef.current);
    setAuctionStamp(stampPayload);
    stampTimerRef.current = setTimeout(() => {
      setAuctionStamp(null);
      advanceToNextPlayer(finishedPlayerId);
    }, 5000);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (!newUserForm.username.trim() || !newUserForm.password) return;
    if (editingUserId) {
      const existing = users.find((u) => u.id === editingUserId);
      const updated = {
        ...existing,
        id: editingUserId,
        name: newUserForm.name.trim(),
        mobile: newUserForm.mobile.trim(),
        username: newUserForm.username.trim(),
        password: newUserForm.password,
        email: newUserForm.email.trim(),
        role: newUserForm.role || 'owner',
      };
      const nextList = users.map((u) => (u.id === editingUserId ? updated : u));
      setUsers(nextList);
      await persistUserToSupabase(updated);
      setEditingUserId(null);
      setNewUserForm({ name: '', mobile: '', username: '', password: '', email: '', role: 'owner' });
      setShowCreateUserModal(false);
      showToast(`User "${updated.username}" updated.`);
      await sendUserListEmail(nextList, `User updated (${updated.username})`);
      return;
    }
    const created = {
      id: `u-${Date.now()}`,
      name: newUserForm.name.trim(),
      mobile: newUserForm.mobile.trim(),
      username: newUserForm.username.trim(),
      password: newUserForm.password,
      email: newUserForm.email.trim(),
      role: newUserForm.role || 'owner',
      active: true,
      ownerTeamId: null,
    };
    const nextList = [...users, created];
    setUsers(nextList);
    const saved = await persistUserToSupabase(created);
    setNewUserForm({ name: '', mobile: '', username: '', password: '', email: '', role: 'owner' });
    setShowCreateUserModal(false);
    showToast(saved ? `User "${created.username}" saved & created.` : `User "${created.username}" created.`);
    await sendUserListEmail(nextList, `New user created (${created.username})`);
  };

  const handleDeleteUser = async (userId) => {
    const target = users.find((u) => u.id === userId);
    if (!target || target.username === 'JMCC') return;
    const nextList = users.filter((u) => u.id !== userId);
    setUsers(nextList);
    await deleteUserFromSupabase(userId);
    showToast(`User "${target.username}" deleted.`);
    await sendUserListEmail(nextList, `User deleted (${target.username})`);
  };

  const toggleUserLock = async (userId) => {
    const target = users.find((u) => u.id === userId);
    const nextList = users.map((u) => (u.id === userId ? { ...u, active: !u.active } : u));
    setUsers(nextList);
    if (target) {
      await persistUserToSupabase({ ...target, active: !target.active });
    }
    showToast('User access updated.');
  };

  const handleSell = () => {
    if (!currentPlayer) return;
    const team = seasonTeams.find((t) => t.id === Number(selectedTeamId));
    if (!team) {
      showToast('Please select a team.');
      return;
    }
    const price = Number(bidAmount) || 0;
    if (price <= 0) {
      showToast('Enter a valid bid amount.');
      return;
    }
    if (team.budget < price) {
      showToast(`${team.name} does not have enough balance!`);
      return;
    }
    setPlayers((prev) =>
      prev.map((p) =>
        p.id === currentPlayer.id ? { ...p, status: 'sold', soldTo: team.id, soldPrice: price } : p
      )
    );
    setTeams((prev) =>
      prev.map((t) =>
        t.id === team.id
          ? {
              ...t,
              budget: t.budget - price,
              squad: [...t.squad, { id: currentPlayer.id, name: currentPlayer.name, role: currentPlayer.role, photo: currentPlayer.photo, soldPrice: price }],
            }
          : t
      )
    );
    triggerStampHold(
      { type: 'sold', playerName: currentPlayer.name, teamName: team.name, price: fmt(price) },
      currentPlayer.id
    );
  };

  const handleAddTeam = (e) => {
    e.preventDefault();
    if (!newTeam.name.trim() || !newTeam.shortName.trim()) return;
    const budgetVal = Number(newTeam.budget) || 100000;
    const team = {
      id: Date.now(),
      seasonId: activeSeason.id,
      name: newTeam.name.trim(),
      shortName: newTeam.shortName.trim().toUpperCase().slice(0, 4),
      color: TEAM_COLORS[seasonTeams.length % TEAM_COLORS.length],
      initialBudget: budgetVal,
      budget: budgetVal,
      logo: newTeam.photo || '',
      squad: [],
    };
    setTeams((prev) => [...prev, team]);
    setNewTeam({ name: '', shortName: '', budget: 100000, photo: '' });
    showToast(`Team ${team.name} added.`);
  };

  const handleUnsold = () => {
    if (!currentPlayer) return;
    setPlayers((prev) =>
      prev.map((p) =>
        p.id === currentPlayer.id ? { ...p, status: 'unsold', soldTo: null, soldPrice: 0 } : p
      )
    );
    triggerStampHold({ type: 'unsold', playerName: currentPlayer.name }, currentPlayer.id);
  };

  const isAdmin = currentUser?.role === 'admin';

  const WelcomeBanner = () => (
    <div className="bg-gradient-to-r from-emerald-900/90 via-teal-900/80 to-slate-900 border border-emerald-500/40 rounded-2xl p-4 text-center shadow-lg">
      <div className="inline-flex items-center gap-2 text-emerald-300 text-[11px] font-bold uppercase tracking-widest mb-1">
        <Sparkles size={14} /> Official Cricket Auction Portal
      </div>
      <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
        Welcome to Joseph Memorial Cricket Club
      </h2>
      <p className="text-xs text-emerald-100/80 mt-0.5">
        Live player auctions, franchise wallets & season management
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30">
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
            <button
              type="button"
              onClick={() => setActivePage('home')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activePage === 'home' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Home
            </button>

            {currentUser && (
              <>
                <button
                  type="button"
                  onClick={() => setActivePage('register')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    activePage === 'register' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Register
                </button>
                <button
                  type="button"
                  onClick={() => setActivePage('owners')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    activePage === 'owners' || activePage === 'owner-detail'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Owners
                </button>
                <button
                  type="button"
                  onClick={() => setShowSeasonModal(true)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 border border-slate-700 text-emerald-300 hover:border-emerald-500/60 flex items-center gap-1.5 transition"
                >
                  <Calendar size={13} />
                  <span className="hidden md:inline">{activeSeason?.name}</span>
                  <span className="md:hidden">Season</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActivePage('auction');
                    setAuctionTab('live');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                    activePage === 'auction'
                      ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                  }`}
                >
                  <Play size={12} /> Live Room
                </button>
              </>
            )}

            {currentUser ? (
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 flex items-center gap-1.5 transition"
              >
                <LogOut size={13} /> Logout
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActivePage('login')}
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 flex items-center gap-1.5 transition"
              >
                <LogIn size={13} /> Sign In
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 bg-slate-900 border border-emerald-500/50 text-emerald-200 px-4 py-2.5 rounded-xl text-xs font-bold shadow-2xl">
            {toast}
          </div>
        )}

        {/* HOME PAGE */}
        {activePage === 'home' && (
          <div className="space-y-8">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 border border-emerald-500/30 p-8 sm:p-12">
              <div className="max-w-2xl space-y-5">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
                  <Trophy size={13} /> Joseph Memorial Cricket Club
                </span>
                <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                  Live Cricket Auction Room & Franchise Wallets
                </h1>
                <p className="text-slate-300 text-sm sm:text-base">
                  Manage seasons, register players with profile photos, track real-time owner purse balances, and run thrilling live auctions with 3D SOLD/UNSOLD animations.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  {currentUser ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setActivePage('register')}
                        className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-sm transition"
                      >
                        Register as Player
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivePage('owners')}
                        className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-sm transition"
                      >
                        View Owner Wallets
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActivePage('auction');
                          setAuctionTab('live');
                        }}
                        className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition"
                      >
                        <Gavel size={16} /> Launch Auction Room
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActivePage('login')}
                      className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition"
                    >
                      <LogIn size={16} /> Sign In to Continue
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <p className="text-xs text-slate-400 font-semibold">Registered Players</p>
                <p className="text-3xl font-black text-white mt-1">{seasonPlayers.length}</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <p className="text-xs text-slate-400 font-semibold">Franchise Teams</p>
                <p className="text-3xl font-black text-emerald-400 mt-1">{seasonTeams.length}</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <p className="text-xs text-slate-400 font-semibold">Active Season</p>
                <p className="text-lg font-black text-white mt-2 truncate">{activeSeason?.name}</p>
              </div>
            </div>
          </div>
        )}

        {/* LOGIN PAGE */}
        {activePage === 'login' && (
          <div className="max-w-md mx-auto space-y-5 py-4">
            <WelcomeBanner />
            <form
              onSubmit={handleLogin}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl"
            >
              <div className="flex items-center gap-2 text-white font-black text-xl">
                <Shield size={20} className="text-emerald-400" /> Member Sign In
              </div>
              {loginError && (
                <div className="bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-semibold rounded-xl p-3">
                  {loginError}
                </div>
              )}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Username</label>
                <input
                  required
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  placeholder="Enter username"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Password</label>
                <input
                  required
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="Enter password"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm transition"
              >
                Sign In
              </button>
            </form>
          </div>
        )}

        {/* PUBLIC PLAYER REGISTRATION PAGE */}
        {activePage === 'register' && (
          <div className="max-w-lg mx-auto space-y-5">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="text-2xl font-black text-white">Player Registration</h2>
                <p className="text-xs text-slate-400 mt-1">Register for {activeSeason?.name}</p>
              </div>
              {regSuccess && (
                <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold rounded-xl p-3">
                  {regSuccess}
                </div>
              )}
              <form onSubmit={handlePublicRegister} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Full Name</label>
                  <input
                    required
                    value={regForm.name}
                    onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                    placeholder="Enter player full name"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Playing Role</label>
                  <select
                    value={regForm.role}
                    onChange={(e) => setRegForm({ ...regForm, role: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Mobile Number</label>
                  <input
                    value={regForm.mobile}
                    onChange={(e) => setRegForm({ ...regForm, mobile: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white"
                  />
                </div>
                <div className="flex items-center gap-4 bg-slate-950 border border-dashed border-slate-700 rounded-2xl p-4">
                  {regForm.photo ? (
                    <img src={regForm.photo} alt="Preview" className="w-16 h-16 rounded-2xl object-cover border border-slate-700 shrink-0" />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 shrink-0">
                      <Upload size={20} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <label className="text-xs font-bold text-slate-300 block mb-1">Profile Photo</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleRegPhotoUpload}
                      className="text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-500/20 file:text-emerald-300 file:font-bold hover:file:bg-emerald-500/30 w-full"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm transition"
                >
                  Submit Registration
                </button>
              </form>
            </div>
          </div>
        )}

        {/* OWNERS PORTAL */}
        {activePage === 'owners' && currentUser && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-black text-white flex items-center gap-2">
                  <Wallet size={22} className="text-emerald-400" /> Franchise Owners & Wallets
                </h2>
                <p className="text-xs text-slate-400">Click any franchise to view its detailed squad & wallet balance sheet.</p>
              </div>
              <button
                type="button"
                onClick={() => copyShareLink('owners-wallets', 'Owners Wallet Balance')}
                className="px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-1.5"
              >
                <Share2 size={13} /> Share Wallet-Only Link
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {seasonTeams.map((t) => {
                const spent = t.initialBudget - t.budget;
                const pct = t.initialBudget > 0 ? Math.min(100, Math.round((t.budget / t.initialBudget) * 100)) : 0;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setSelectedOwnerTeamId(t.id);
                      setActivePage('owner-detail');
                    }}
                    className="text-left bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-emerald-500/40 rounded-3xl p-6 space-y-4 transition"
                  >
                    <div className="flex items-center gap-3">
                      {t.logo ? (
                        <img src={t.logo} alt={t.name} className="w-12 h-12 rounded-2xl object-cover border border-slate-700" />
                      ) : (
                        <div className={`w-12 h-12 rounded-2xl ${t.color} flex items-center justify-center text-white font-black text-sm`}>
                          {t.shortName}
                        </div>
                      )}
                      <div>
                        <h3 className="text-lg font-black text-white">{t.name}</h3>
                        <p className="text-xs text-slate-400">{t.squad.length} Players Bought</p>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-slate-400">Remaining Balance</span>
                        <span className="font-mono text-emerald-400">{fmt(t.budget)}</span>
                      </div>
                      <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Spent: {fmt(spent)}</span>
                        <span>Initial: {fmt(t.initialBudget)}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* PER-OWNER DETAIL */}
        {activePage === 'owner-detail' && currentUser && selectedOwnerTeam && (
          <div className="space-y-6">
            <button
              type="button"
              onClick={() => setActivePage('owners')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white"
            >
              <ArrowLeft size={14} /> Back to Owners
            </button>
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={`w-16 h-16 rounded-2xl ${selectedOwnerTeam.color} flex items-center justify-center text-white font-black text-xl`}>
                  {selectedOwnerTeam.shortName}
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white">{selectedOwnerTeam.name}</h2>
                  <p className="text-xs text-slate-400">Owner Wallet & Squad Sheet — {activeSeason?.name}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-right">
                  <p className="text-[11px] text-slate-400 font-semibold">Remaining</p>
                  <p className="text-xl font-mono font-black text-emerald-400">{fmt(selectedOwnerTeam.budget)}</p>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-right">
                  <p className="text-[11px] text-slate-400 font-semibold">Spent</p>
                  <p className="text-xl font-mono font-black text-rose-400">
                    {fmt(selectedOwnerTeam.initialBudget - selectedOwnerTeam.budget)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3">
              <h3 className="text-lg font-black text-white">Acquired Squad ({selectedOwnerTeam.squad.length})</h3>
              {selectedOwnerTeam.squad.length === 0 ? (
                <p className="text-sm text-slate-500 italic py-8 text-center">No players acquired yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedOwnerTeam.squad.map((p) => (
                    <div key={p.id} className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-xl px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.photo ? (
                          <img src={p.photo} alt={p.name} className="w-10 h-10 rounded-full object-cover border border-slate-700" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-xs font-black text-slate-300">
                            {p.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-bold text-white">{p.name}</p>
                          <p className="text-[11px] text-slate-400">{p.role}</p>
                        </div>
                      </div>
                      <span className="font-mono text-sm font-black text-emerald-400">{fmt(p.soldPrice)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* OWNERS WALLET-ONLY SHARED LINK VIEW */}
        {activePage === 'owners-wallets-public' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-emerald-500/30 rounded-2xl p-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">Live Wallet Balance Only</p>
                <h2 className="text-2xl font-black text-white">{activeSeason?.name} — Team Wallets</h2>
              </div>
              {currentUser && (
                <button
                  type="button"
                  onClick={() => setActivePage('auction')}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white"
                >
                  Back to Auction Room
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {seasonTeams.map((t) => {
                const spent = t.initialBudget - t.budget;
                const pct = t.initialBudget > 0 ? Math.min(100, Math.round((t.budget / t.initialBudget) * 100)) : 0;
                return (
                  <div key={t.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-2xl ${t.color} flex items-center justify-center text-white font-black text-sm`}>
                        {t.shortName}
                      </div>
                      <div>
                        <h3 className="text-lg font-black text-white">{t.name}</h3>
                        <p className="text-xs text-slate-400">{t.shortName}</p>
                      </div>
                    </div>
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-center">
                      <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Wallet Balance</p>
                      <p className="text-3xl font-mono font-black text-emerald-400 mt-1">{fmt(t.budget)}</p>
                    </div>
                    <div className="space-y-1">
                      <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Spent: {fmt(spent)}</span>
                        <span>Total: {fmt(t.initialBudget)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* LIVE AUCTION PROJECTOR BROADCAST VIEW */}
        {activePage === 'projector' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 border border-emerald-500/40 rounded-3xl px-6 py-4">
              <div className="flex items-center gap-3">
                <Tv size={24} className="text-emerald-400" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">Live Broadcast • Projector View</p>
                  <h2 className="text-xl sm:text-2xl font-black text-white">{activeSeason?.name}</h2>
                </div>
              </div>
              {currentUser && (
                <button
                  type="button"
                  onClick={() => setActivePage('auction')}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white"
                >
                  Exit Projector
                </button>
              )}
            </div>

            {currentPlayer ? (
              <div className="bg-slate-900 border-2 border-emerald-500/30 rounded-3xl p-8 sm:p-12 flex flex-col lg:flex-row items-center gap-10 shadow-2xl">
                {currentPlayer.photo ? (
                  <img
                    src={currentPlayer.photo}
                    alt={currentPlayer.name}
                    className="w-48 h-48 sm:w-64 sm:h-64 rounded-3xl object-cover border-4 border-emerald-500/50 shadow-2xl"
                  />
                ) : (
                  <div className="w-48 h-48 sm:w-64 sm:h-64 rounded-3xl bg-gradient-to-br from-slate-800 to-slate-950 border-4 border-slate-700 flex items-center justify-center text-6xl font-black text-emerald-400">
                    {currentPlayer.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="flex-1 text-center lg:text-left space-y-4">
                  <span className="inline-block px-4 py-1 rounded-full bg-blue-500/20 text-blue-300 text-sm font-black uppercase tracking-widest">
                    {currentPlayer.role}
                  </span>
                  <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight">
                    {currentPlayer.name}
                  </h1>
                  <div className="pt-2">
                    <p className="text-xs uppercase tracking-widest text-slate-400 font-bold">Current Bid</p>
                    <p className="text-5xl sm:text-6xl font-mono font-black text-emerald-400 mt-1">
                      {fmt(bidAmount)}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-16 text-center text-slate-400 text-lg font-bold">
                Waiting for the next player...
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {seasonTeams.map((t) => (
                <div key={t.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-8 h-8 rounded-lg ${t.color} flex items-center justify-center text-[10px] font-black text-white shrink-0`}>
                      {t.shortName}
                    </div>
                    <span className="text-xs font-bold text-white truncate">{t.name}</span>
                  </div>
                  <span className="text-xs font-mono font-black text-emerald-400 shrink-0">{fmt(t.budget)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AUCTION ROOM */}
        {activePage === 'auction' && currentUser && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Share2 size={15} className="text-emerald-400" />
                <span>Shareable Links ({activeSeason?.name})</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => copyShareLink('register', 'Player Registration')}
                  className="px-3 py-1.5 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 text-blue-300 text-xs font-bold flex items-center gap-1.5"
                >
                  <Copy size={12} /> Copy Register Link
                </button>
                <button
                  type="button"
                  onClick={() => copyShareLink('owners-wallets', 'Owners Wallet Balance')}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-1.5"
                >
                  <Copy size={12} /> Copy Owners Wallet Link
                </button>
                <button
                  type="button"
                  onClick={() => copyShareLink('projector', 'Projector Broadcast')}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5"
                >
                  <Copy size={12} /> Copy Projector Link
                </button>
                <button
                  type="button"
                  onClick={() => setActivePage('owners-wallets-public')}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1"
                >
                  <ExternalLink size={12} /> Preview Wallets
                </button>
                <button
                  type="button"
                  onClick={() => setActivePage('projector')}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1"
                >
                  <Tv size={12} /> Open Projector
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-800">
                {[
                  { id: 'my-auction', label: 'My Auction' },
                  { id: 'setup', label: 'Setup & Currency' },
                  { id: 'live', label: 'Live Auction Room' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAuctionTab(tab.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                      auctionTab === tab.id
                        ? 'bg-emerald-500 text-slate-950 shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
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

            {/* TAB 1: MY AUCTION */}
            {auctionTab === 'my-auction' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setMyAuctionDropdownOpen((prev) => !prev)}
                      className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-emerald-500/40 text-white font-bold text-sm shadow-lg transition-all"
                    >
                      <span>
                        {myAuctionView === 'all' && 'My Auction (Players & Teams)'}
                        {myAuctionView === 'players' && `Participated Players (${seasonPlayers.length})`}
                        {myAuctionView === 'teams' && `Teams Name (${seasonTeams.length})`}
                      </span>
                      <ChevronDown
                        size={16}
                        className={`text-emerald-400 transition-transform duration-200 ${myAuctionDropdownOpen ? 'rotate-180' : ''}`}
                      />
                    </button>

                    {myAuctionDropdownOpen && (
                      <div className="absolute left-0 mt-2 w-72 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden z-30">
                        {[
                          { id: 'all', label: 'My Auction (Overview)', desc: 'View both players & teams' },
                          { id: 'players', label: `Participated Players (${seasonPlayers.length})`, desc: 'Separate players list with photos' },
                          { id: 'teams', label: `Teams Name (${seasonTeams.length})`, desc: 'Separate teams & remaining purse' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setMyAuctionView(opt.id);
                              setMyAuctionDropdownOpen(false);
                            }}
                            className={`w-full text-left px-4 py-3 border-b border-slate-800 last:border-b-0 transition-colors ${
                              myAuctionView === opt.id
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : 'text-slate-200 hover:bg-slate-800'
                            }`}
                          >
                            <p className="text-sm font-bold">{opt.label}</p>
                            <p className="text-[11px] text-slate-400">{opt.desc}</p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className={`grid grid-cols-1 ${myAuctionView === 'all' ? 'lg:grid-cols-2' : ''} gap-6`}>
                  {(myAuctionView === 'all' || myAuctionView === 'players') && (
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3">
                      <h3 className="text-lg font-black text-white">Participated Players ({seasonPlayers.length})</h3>
                      {seasonPlayers.length === 0 ? (
                        <p className="text-sm text-slate-500 italic py-6 text-center bg-slate-950 rounded-2xl border border-slate-800">
                          No players registered yet in {activeSeason?.name}.
                        </p>
                      ) : (
                        seasonPlayers.map((p, idx) => (
                          <div key={p.id} className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm">
                            <div className="flex items-center gap-3 min-w-0">
                              {p.photo ? (
                                <img src={p.photo} alt={p.name} className="w-10 h-10 rounded-full object-cover border border-slate-700 shrink-0" />
                              ) : (
                                <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-black text-slate-400 shrink-0">
                                  {p.name?.slice(0, 2).toUpperCase()}
                                </div>
                              )}
                              <div className="truncate">
                                <p className="text-white font-semibold truncate">#{idx + 1} {p.name}</p>
                                <p className="text-xs text-slate-400">{p.role}</p>
                              </div>
                            </div>
                            <span className={`text-[11px] uppercase font-bold px-2.5 py-0.5 rounded-full ${
                              p.status === 'sold'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : p.status === 'unsold'
                                ? 'bg-rose-500/20 text-rose-400'
                                : 'bg-blue-500/20 text-blue-400'
                            }`}>
                              {p.status}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {(myAuctionView === 'all' || myAuctionView === 'teams') && (
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3">
                      <h3 className="text-lg font-black text-white">Teams Name ({seasonTeams.length})</h3>
                      {seasonTeams.length === 0 ? (
                        <p className="text-sm text-slate-500 italic py-6 text-center bg-slate-950 rounded-2xl border border-slate-800">
                          No teams added yet in {activeSeason?.name}.
                        </p>
                      ) : (
                        seasonTeams.map((t) => (
                          <div key={t.id} className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm">
                            <div className="flex items-center gap-3">
                              <div className={`w-9 h-9 rounded-lg ${t.color} flex items-center justify-center text-xs font-black text-white`}>
                                {t.shortName}
                              </div>
                              <span className="text-white font-semibold">{t.name} <span className="text-xs text-slate-400">({t.shortName})</span></span>
                            </div>
                            <span className="font-mono text-emerald-400 font-bold">{fmt(t.budget)}</span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* ADMIN-ONLY USER MANAGEMENT PANEL */}
                {isAdmin && (
                  <div className="bg-slate-900 border border-amber-500/30 rounded-3xl p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-black text-white flex items-center gap-2">
                          <Shield size={18} className="text-amber-400" /> Administrator User Access
                        </h3>
                        <p className="text-xs text-slate-400">Visible only to administrators. Auto-mails list to jerry.satish@gmail.com.</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(buildUsersSummary(users));
                              setCopiedUsers(true);
                              setTimeout(() => setCopiedUsers(false), 2000);
                            } catch {}
                          }}
                          className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5"
                        >
                          {copiedUsers ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                          Copy List
                        </button>
                        <button
                          type="button"
                          onClick={() => sendUserListEmail(users, 'Manual user list export')}
                          className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-emerald-300 flex items-center gap-1.5"
                        >
                          <Mail size={14} /> Mail List
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingUserId(null);
                            setNewUserForm({ name: '', mobile: '', username: '', password: '', email: '', role: 'owner' });
                            setShowCreateUserModal(true);
                          }}
                          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black flex items-center gap-1.5"
                        >
                          <UserPlus size={14} /> Create New User
                        </button>
                      </div>
                    </div>

                    {mailStatus && (
                      <div className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-2">
                        {mailStatus}
                      </div>
                    )}

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="text-slate-400 border-b border-slate-800">
                            <th className="py-2 pr-3">Name</th>
                            <th className="py-2 pr-3">Username</th>
                            <th className="py-2 pr-3">Mobile</th>
                            <th className="py-2 pr-3">Email</th>
                            <th className="py-2 pr-3">Role</th>
                            <th className="py-2 text-right">Access</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map((u) => (
                            <tr key={u.id} className="border-b border-slate-800/60">
                              <td className="py-2.5 pr-3 font-semibold text-white">{u.name}</td>
                              <td className="py-2.5 pr-3 font-mono text-emerald-300">{u.username}</td>
                              <td className="py-2.5 pr-3 text-slate-300">{u.mobile || '-'}</td>
                              <td className="py-2.5 pr-3 text-slate-300">{u.email || '-'}</td>
                              <td className="py-2.5 pr-3 uppercase text-[10px] font-bold text-slate-400">{u.role}</td>
                              <td className="py-2.5 text-right space-x-2">
                                {u.username === 'JMCC' ? (
                                  <span className="text-[11px] font-bold text-emerald-400">PRIMARY</span>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingUserId(u.id);
                                        setNewUserForm({
                                          name: u.name || '',
                                          mobile: u.mobile || '',
                                          username: u.username || '',
                                          password: u.password || '',
                                          email: u.email || '',
                                          role: u.role || 'owner',
                                        });
                                        setShowCreateUserModal(true);
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-300 text-[11px] font-bold"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => toggleUserLock(u.id)}
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                                        u.active
                                          ? 'bg-emerald-500/15 text-emerald-300 hover:bg-rose-500/20 hover:text-rose-300'
                                          : 'bg-rose-500/20 text-rose-300 hover:bg-emerald-500/20 hover:text-emerald-300'
                                      }`}
                                    >
                                      {u.active ? <Unlock size={12} /> : <Lock size={12} />}
                                      {u.active ? 'Open' : 'Locked'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteUser(u.id)}
                                      className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 text-[11px] font-bold"
                                    >
                                      Delete
                                    </button>
                                  </>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: SETUP & CURRENCY */}
            {auctionTab === 'setup' && (
              <div className="space-y-6">
                <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-400">
                      <SlidersHorizontal size={18} />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-white">Currency & Purse Scale</h3>
                      <p className="text-xs text-slate-400">Preview: <span className="font-mono text-emerald-400 font-bold">{fmt(100000)}</span></p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <select
                      value={currencyMode}
                      onChange={(e) => setCurrencyMode(e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white"
                    >
                      <option value="INR">Amount (₹)</option>
                      <option value="PTS">Points (Pts)</option>
                      <option value="CR">Credits (Cr)</option>
                    </select>
                    <select
                      value={purseScale}
                      onChange={(e) => setPurseScale(e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white"
                    >
                      <option value="H">Hundreds (Raw)</option>
                      <option value="K">Thousands (K)</option>
                      <option value="L">Lakhs (L)</option>
                      <option value="Cr">Crores (Cr)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <form onSubmit={handleAddTeam} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2"><Plus size={18} className="text-emerald-400" /> Add Team</h3>
                    <input
                      required
                      placeholder="Team Name"
                      value={newTeam.name}
                      onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        required
                        placeholder="Short Code (e.g. JMC)"
                        value={newTeam.shortName}
                        onChange={(e) => setNewTeam({ ...newTeam, shortName: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"
                      />
                      <input
                        required
                        type="number"
                        placeholder="Budget"
                        value={newTeam.budget}
                        onChange={(e) => setNewTeam({ ...newTeam, budget: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"
                      />
                    </div>
                    <div className="flex items-center gap-3 bg-slate-950 border border-dashed border-slate-700 rounded-xl p-3">
                      {newTeam.photo ? (
                        <img src={newTeam.photo} alt="Team Logo Preview" className="w-12 h-12 rounded-lg object-cover border border-slate-700" />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-[10px] text-slate-500 font-bold">LOGO</div>
                      )}
                      <div className="flex-1 min-w-0">
                        <label className="text-xs font-semibold text-slate-300 block mb-1">Team Photo / Logo</label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleTeamPhotoUpload}
                          className="text-xs text-slate-400 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-500/20 file:text-emerald-300 file:font-bold hover:file:bg-emerald-500/30 w-full"
                        />
                      </div>
                    </div>
                    <button type="submit" className="w-full py-2.5 bg-emerald-500 text-slate-950 font-black rounded-xl text-sm">Add Team</button>
                  </form>

                  <form onSubmit={handleAddPlayer} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2"><Plus size={18} className="text-blue-400" /> Add Player</h3>
                    <input
                      required
                      placeholder="Full Name"
                      value={newPlayer.name}
                      onChange={(e) => setNewPlayer({ ...newPlayer, name: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"
                    />
                    <select
                      value={newPlayer.role}
                      onChange={(e) => setNewPlayer({ ...newPlayer, role: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                    <div className="flex items-center gap-3 bg-slate-950 border border-dashed border-slate-700 rounded-xl p-3">
                      {newPlayer.photo ? (
                        <img src={newPlayer.photo} alt="Player Preview" className="w-12 h-12 rounded-lg object-cover border border-slate-700" />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-[10px] text-slate-500 font-bold">PHOTO</div>
                      )}
                      <div className="flex-1 min-w-0">
                        <label className="text-xs font-semibold text-slate-300 block mb-1">Profile Photo</label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePlayerPhotoUpload}
                          className="text-xs text-slate-400 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-blue-500/20 file:text-blue-300 file:font-bold hover:file:bg-blue-500/30 w-full"
                        />
                      </div>
                    </div>
                    <button type="submit" className="w-full py-2.5 bg-blue-500 text-white font-bold rounded-xl text-sm">Add Player</button>
                  </form>
                </div>
              </div>
            )}

            {/* TAB 3: LIVE AUCTION ROOM */}
            {auctionTab === 'live' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
                  {currentPlayer ? (
                    <>
                      <div className="flex flex-wrap items-center gap-5">
                        {currentPlayer.photo ? (
                          <img src={currentPlayer.photo} alt={currentPlayer.name} className="w-24 h-24 rounded-3xl object-cover border-2 border-emerald-500/50 shadow-xl" />
                        ) : (
                          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-slate-800 to-slate-950 border-2 border-slate-700 flex items-center justify-center text-2xl font-black text-emerald-400">
                            {currentPlayer.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-[180px]">
                          <span className={`inline-block text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full mb-2 ${
                            currentPlayer.status === 'sold'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : currentPlayer.status === 'unsold'
                              ? 'bg-rose-500/20 text-rose-400'
                              : 'bg-blue-500/20 text-blue-400'
                          }`}>
                            {currentPlayer.status}
                          </span>
                          <h2 className="text-3xl font-black text-white">{currentPlayer.name}</h2>
                          <p className="text-sm text-slate-400 font-semibold">{currentPlayer.role}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950 border border-slate-800 rounded-2xl p-4">
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 block mb-1">Bidding Team</label>
                          <select
                            value={selectedTeamId}
                            onChange={(e) => setSelectedTeamId(Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                          >
                            {seasonTeams.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.name} ({fmt(t.budget)})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 block mb-1">Bid Amount</label>
                          <input
                            type="number"
                            value={bidAmount}
                            onChange={(e) => setBidAmount(Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono text-emerald-400 font-bold"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleApplySlabBid}
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-xs font-black text-emerald-300"
                        >
                          Slab + {fmt(getSlabStepForBid(bidAmount))}
                        </button>
                        {[1000, 2000, 5000, 10000].map((inc) => (
                          <button
                            key={inc}
                            type="button"
                            onClick={() => setBidAmount((prev) => (Number(prev) || 0) + inc)}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
                          >
                            + {fmt(inc)}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setBidAmount(5000)}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1"
                        >
                          <RotateCcw size={12} /> Reset
                        </button>
                      </div>

                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-black text-white">Bid Increment Rules (Slabs)</p>
                          <span className="text-[11px] text-slate-400">
                            Active step for {fmt(bidAmount)}: <strong className="text-emerald-400">{fmt(getSlabStepForBid(bidAmount))}</strong>
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {[...bidSlabs]
                            .sort((a, b) => (a.upTo ?? Infinity) - (b.upTo ?? Infinity))
                            .map((s) => (
                              <div
                                key={s.id}
                                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs"
                              >
                                <span className="text-slate-300">
                                  {s.upTo === null ? 'Above last slab' : `Below ${fmt(s.upTo)}`} →{' '}
                                  <strong className="text-emerald-400">+{fmt(s.step)}</strong>
                                </span>
                                {bidSlabs.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveSlab(s.id)}
                                    className="text-rose-400 hover:text-rose-300 font-bold"
                                  >
                                    ✕
                                  </button>
                                )}
                              </div>
                            ))}
                        </div>
                        <form onSubmit={handleAddSlab} className="flex flex-wrap gap-2">
                          <input
                            type="number"
                            placeholder="Up to amount (blank = above)"
                            value={newSlab.upTo}
                            onChange={(e) => setNewSlab({ ...newSlab, upTo: e.target.value })}
                            className="flex-1 min-w-[160px] bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                          />
                          <input
                            required
                            type="number"
                            placeholder="Increase by"
                            value={newSlab.step}
                            onChange={(e) => setNewSlab({ ...newSlab, step: e.target.value })}
                            className="w-32 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                          />
                          <button
                            type="submit"
                            className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-emerald-300"
                          >
                            + Add Rule
                          </button>
                        </form>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                        <button
                          type="button"
                          onClick={handleSell}
                          className="py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 size={16} /> SOLD
                        </button>
                        <button
                          type="button"
                          onClick={handleUnsold}
                          className="py-3.5 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-black text-sm shadow-lg shadow-rose-500/20 flex items-center justify-center gap-1.5"
                        >
                          <XCircle size={16} /> UNSOLD
                        </button>
                        <button
                          type="button"
                          onClick={() => advanceToNextPlayer(null)}
                          className="py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-sm flex items-center justify-center gap-1.5"
                        >
                          Next <ArrowRight size={15} />
                        </button>
                        <select
                          aria-label="Manual Select Player"
                          value={currentPlayer.id}
                          onChange={(e) => setCurrentPlayerId(Number(e.target.value))}
                          className="py-3.5 px-2 rounded-2xl bg-slate-950 border border-emerald-500/40 text-emerald-300 font-bold text-xs"
                        >
                          {seasonPlayers.map((p) => (
                            <option key={p.id} value={p.id}>
                              Manual: {p.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  ) : (
                    <p className="text-center text-slate-500 py-12">Add players in Setup to start the auction.</p>
                  )}
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                  <h3 className="text-base font-black text-white flex items-center gap-2">
                    <Users size={16} className="text-emerald-400" /> Players Queue by Role
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {['All', ...ROLES].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRoleFilter(r)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                          roleFilter === r
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                    {filteredQueue.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setCurrentPlayerId(p.id)}
                        className={`w-full text-left flex items-center justify-between px-3 py-2.5 rounded-xl border transition ${
                          currentPlayer?.id === p.id
                            ? 'bg-emerald-500/15 border-emerald-500/50'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {p.photo ? (
                            <img src={p.photo} alt={p.name} className="w-8 h-8 rounded-full object-cover border border-slate-700 shrink-0" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-black text-slate-300 shrink-0">
                              {p.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="truncate">
                            <p className="text-xs font-bold text-white truncate">{p.name}</p>
                            <p className="text-[10px] text-slate-400">{p.role}</p>
                          </div>
                        </div>
                        <span className={`text-[10px] uppercase font-bold ${
                          p.status === 'sold' ? 'text-emerald-400' : p.status === 'unsold' ? 'text-rose-400' : 'text-blue-400'
                        }`}>
                          {p.status}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* SEASON MODAL */}
      {showSeasonModal && currentUser && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white">Manage Seasons</h3>
              <button type="button" onClick={() => setShowSeasonModal(false)} className="text-slate-400 hover:text-white text-sm font-bold">✕</button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {seasons.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setActiveSeasonId(s.id);
                    setShowSeasonModal(false);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-bold ${
                    s.id === activeSeasonId
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-700'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
            <form onSubmit={handleCreateSeason} className="flex gap-2 pt-2 border-t border-slate-800">
              <input
                required
                value={newSeasonName}
                onChange={(e) => setNewSeasonName(e.target.value)}
                placeholder="New Season Name"
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
              <button type="submit" className="px-4 py-2 bg-emerald-500 text-slate-950 font-black rounded-xl text-xs">
                Create
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CREATE / MODIFY USER MODAL */}
      {showCreateUserModal && isAdmin && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <WelcomeBanner />
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white">{editingUserId ? 'Modify User' : 'Create New User'}</h3>
              <button
                type="button"
                onClick={() => {
                  setShowCreateUserModal(false);
                  setEditingUserId(null);
                }}
                className="text-slate-400 hover:text-white text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveUser} className="space-y-3">
              <input
                required
                placeholder="Name"
                value={newUserForm.name}
                onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
              />
              <input
                required
                placeholder="Mobile Number"
                value={newUserForm.mobile}
                onChange={(e) => setNewUserForm({ ...newUserForm, mobile: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Username"
                  value={newUserForm.username}
                  onChange={(e) => setNewUserForm({ ...newUserForm, username: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
                />
                <input
                  required
                  type="password"
                  placeholder="Password"
                  value={newUserForm.password}
                  onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
                />
              </div>
              <input
                required
                type="email"
                placeholder="Email ID"
                value={newUserForm.email}
                onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm transition"
              >
                {editingUserId ? 'Save Changes' : 'Create User & Mail List'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3D SOLD / UNSOLD SLAM OVERLAY */}
      {auctionStamp && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          style={{ perspective: '1200px' }}
        >
          <div
            className={`relative w-full max-w-md rounded-3xl p-8 text-center border-4 shadow-2xl transform-gpu transition-all duration-500 ${
              auctionStamp.type === 'sold'
                ? 'bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 border-emerald-400 shadow-emerald-500/40'
                : 'bg-gradient-to-br from-rose-950 via-slate-900 to-slate-950 border-rose-500 shadow-rose-500/40'
            }`}
            style={{
              animation: 'stamp3dSlam 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards',
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              className={`inline-block px-6 py-2 rounded-2xl border-2 text-4xl sm:text-5xl font-black tracking-widest uppercase shadow-xl ${
                auctionStamp.type === 'sold'
                  ? 'border-emerald-300 text-emerald-300 bg-emerald-500/20 rotate-[-6deg]'
                  : 'border-rose-400 text-rose-400 bg-rose-500/20 rotate-[6deg]'
              }`}
              style={{ transform: 'translateZ(40px)' }}
            >
              {auctionStamp.type === 'sold' ? 'SOLD!' : 'UNSOLD'}
            </div>
            <p className="mt-5 text-2xl font-black text-white" style={{ transform: 'translateZ(25px)' }}>
              {auctionStamp.playerName}
            </p>
            {auctionStamp.type === 'sold' && (
              <div className="mt-3 space-y-1" style={{ transform: 'translateZ(20px)' }}>
                <p className="text-sm text-emerald-300 font-bold">Sold to {auctionStamp.teamName}</p>
                <p className="text-3xl font-mono font-black text-white">{auctionStamp.price}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
