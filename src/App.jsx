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
  ExternalLink,
  Pencil,
  Trash2
} from 'lucide-react';

  // Navigation & Auth
  const [activePage, setActivePage] = useState('home'); // 'home' | 'login' | 'register' | 'auction' | 'owners' | 'owner-detail' | 'owners-wallets-public' | 'projector'
  const [publicLinkMode, setPublicLinkMode] = useState(null); // 'register' | 'owners-wallets' | 'projector' | null
  const [users, setUsers] = useState(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('jmcc_current_user');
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

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('jmcc_current_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('jmcc_current_user');
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [currentUser]);

  // Read shared link query params on load (?season=...&view=register|owners-wallets|projector)
// ... existing code ...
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
      if (!res.ok) {
        const errText = await res.text();
        console.error('Supabase delete error:', res.status, errText);
        showToast(`DB Delete Error ${res.status}: Check RLS / API Key`);
        return false;
      }
      setDbStatus('connected');
      return true;
    } catch (err) {
      console.error('Supabase delete exception:', err);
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

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUserForm.username.trim() || !newUserForm.password) return;

    if (editingUserId) {
      const existing = users.find((u) => u.id === editingUserId);
      const updated = {
        ...(existing || {}),
        id: editingUserId,
        name: newUserForm.name.trim(),
        mobile: newUserForm.mobile.trim(),
        username: newUserForm.username.trim(),
        password: newUserForm.password,
        email: newUserForm.email.trim(),
        role: existing?.username === 'JMCC' ? 'admin' : newUserForm.role,
        active: existing?.active ?? true,
        ownerTeamId: existing?.ownerTeamId ?? null,
      };
      const nextList = users.map((u) => (u.id === editingUserId ? updated : u));
      setUsers(nextList);
      if (currentUser?.id === editingUserId) {
        setCurrentUser(updated);
      }
      const saved = await persistUserToSupabase(updated);
      setEditingUserId(null);
      setNewUserForm({ name: '', mobile: '', username: '', password: '', email: '', role: 'owner' });
      setShowCreateUserModal(false);
      showToast(saved ? `User "${updated.username}" updated & saved.` : `User "${updated.username}" updated.`);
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
      role: newUserForm.role,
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

  const handleOpenEditUser = (userObj) => {
    setEditingUserId(userObj.id);
    setNewUserForm({
      name: userObj.name || '',
      mobile: userObj.mobile || '',
      username: userObj.username || '',
      password: userObj.password || '',
      email: userObj.email || '',
      role: userObj.role || 'owner',
    });
    setShowCreateUserModal(true);
  };

  const handleDeleteUser = async (userObj) => {
    if (userObj.username === 'JMCC') {
      showToast('Primary JMCC administrator cannot be deleted.');
      return;
    }
    const nextList = users.filter((u) => u.id !== userObj.id);
    setUsers(nextList);
    const deleted = await deleteUserFromSupabase(userObj.id);
    showToast(deleted ? `User "${userObj.username}" deleted from DB.` : `User "${userObj.username}" removed.`);
    await sendUserListEmail(nextList, `User deleted (${userObj.username})`);
  };

  const toggleUserLock = async (userId) => {
// ... existing code ...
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
                              <td className="py-2.5 text-right">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEditUser(u)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-blue-500/15 text-blue-300 hover:bg-blue-500/25"
                                    title="Modify user"
                                  >
                                    <Pencil size={11} /> Edit
                                  </button>
                                  {u.username === 'JMCC' ? (
                                    <span className="text-[11px] font-bold text-emerald-400 px-1.5">PRIMARY</span>
                                  ) : (
                                    <>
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
                                        onClick={() => handleDeleteUser(u)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                                        title="Delete user"
                                      >
                                        <Trash2 size={11} /> Delete
                                      </button>
                                    </>
                                  )}
                                </div>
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

      {/* CREATE / EDIT USER MODAL (Admin Only) */}
      {showCreateUserModal && isAdmin && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <WelcomeBanner />
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white">
                {editingUserId ? 'Modify User' : 'Create New User'}
              </h3>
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
            <form onSubmit={handleCreateUser} className="space-y-3">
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
                {editingUserId ? 'Save Changes & Mail List' : 'Create User & Mail List'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3D SOLD / UNSOLD SLAM OVERLAY (5-second hold) */}
// ... existing code ...
