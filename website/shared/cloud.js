(() => {
  'use strict';

  const config = window.TYCOON_CONFIG || {};
  const url = String(config.SUPABASE_URL || '').trim();
  const key = String(config.SUPABASE_ANON_KEY || '').trim();
  const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url) && key.length > 30;
  let client = null;
  let currentUser = null;
  let saveTimer = null;
  let loading = false;

  const setStatus = (text, mode = '') => {
    const el = document.getElementById('saveStatus');
    if (!el) return;
    el.className = 'save-status' + (mode ? ' ' + mode : '');
    const label = el.querySelector('span:last-child');
    if (label) label.textContent = text;
  };

  function publishAuth(user) {
    currentUser = user || null;
    window.dispatchEvent(new CustomEvent('tycoon-auth-changed', { detail: { user: currentUser } }));
    if (currentUser) {
      setStatus('Cloud verbunden');
      Promise.resolve().then(async () => {
        await loadCloudSave();
        await loadProfile();
      });
    } else {
      setStatus('Lokal gespeichert');
    }
  }

  async function loadProfile() {
    if (!client || !currentUser) return;
    try {
      const { data, error } = await client.from('profiles').select('username').eq('id', currentUser.id).maybeSingle();
      if (error) throw error;
      if (data?.username && window.TycoonGame) window.TycoonGame.setUsername(data.username);
    } catch (error) {
      console.warn('Profile could not be loaded:', error.message);
    }
  }

  async function loadCloudSave() {
    if (!client || !currentUser || loading) return;
    loading = true;
    setStatus('Lade Cloud-Spielstand…', 'syncing');
    try {
      const { data, error } = await client.from('game_saves').select('save_data, updated_at').eq('user_id', currentUser.id).maybeSingle();
      if (error) throw error;
      if (data?.save_data && window.TycoonGame) {
        const cloudState = data.save_data;
        if (data.updated_at && (!cloudState.lastSavedAt || Date.parse(data.updated_at) > cloudState.lastSavedAt)) {
          cloudState.lastSavedAt = Date.parse(data.updated_at);
        }
        const loaded = window.TycoonGame.loadCloud(cloudState);
        if (!loaded) await saveCloudNow();
      } else if (window.TycoonGame) {
        await saveCloudNow();
      }
      setStatus('Cloud synchronisiert');
    } catch (error) {
      console.error('Cloud save load failed:', error);
      setStatus('Cloud-Sync fehlgeschlagen', 'error');
      window.dispatchEvent(new CustomEvent('tycoon-cloud-error', { detail: { message: error.message } }));
    } finally {
      loading = false;
    }
  }

  async function saveCloudNow() {
    if (!client || !currentUser || !window.TycoonGame) return { error: new Error('Nicht angemeldet.') };
    try {
      setStatus('Synchronisiere…', 'syncing');
      const gameState = window.TycoonGame.getState();
      const { error } = await client.from('game_saves').upsert({
        user_id: currentUser.id,
        save_data: gameState,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });
      if (error) throw error;
      setStatus('Cloud synchronisiert');
      return { data: true };
    } catch (error) {
      console.error('Cloud save failed:', error);
      setStatus('Cloud-Sync fehlgeschlagen', 'error');
      return { error };
    }
  }

  function queueCloudSave() {
    if (!currentUser || !client) return;
    setStatus('Änderungen werden gesichert…', 'syncing');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => saveCloudNow(), 4500);
  }

  function getRedirectUrl() {
    if (window.AndroidApp && typeof window.AndroidApp.openExternal === 'function') return 'goldrushtycoon://auth-callback';
    return window.location.origin + window.location.pathname;
  }

  async function signInGoogle() {
    if (!client) return { error: new Error('Cloud-Konto ist noch nicht konfiguriert.') };
    const { data, error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: getRedirectUrl(), skipBrowserRedirect: true }
    });
    if (error) return { error };
    if (!data?.url) return { error: new Error('Google-Anmeldelink konnte nicht erstellt werden.') };
    if (window.AndroidApp && typeof window.AndroidApp.openExternal === 'function') {
      window.AndroidApp.openExternal(data.url);
    } else {
      window.location.assign(data.url);
    }
    return { data };
  }

  async function handleNativeAuthCallback(callbackUrl) {
    if (!client || !callbackUrl) return;
    try {
      const callback = new URL(callbackUrl);
      const code = callback.searchParams.get('code');
      if (code) {
        const { error } = await client.auth.exchangeCodeForSession(code);
        if (error) throw error;
      } else {
        const fragment = new URLSearchParams(callback.hash.replace(/^#/, ''));
        const access_token = fragment.get('access_token');
        const refresh_token = fragment.get('refresh_token');
        if (access_token && refresh_token) {
          const { error } = await client.auth.setSession({ access_token, refresh_token });
          if (error) throw error;
        }
      }
    } catch (error) {
      console.error('Native auth callback failed:', error);
      setStatus('Anmeldung fehlgeschlagen', 'error');
    }
  }

  window.handleNativeAuthCallback = handleNativeAuthCallback;

  window.TycoonCloud = {
    isConfigured: () => configured && !!client,
    getUser: () => currentUser,
    signIn: (email, password) => client ? client.auth.signInWithPassword({ email, password }) : Promise.resolve({ error: new Error('Supabase ist nicht konfiguriert.') }),
    signUp: (email, password, username) => client ? client.auth.signUp({ email, password, options: { data: { username } } }) : Promise.resolve({ error: new Error('Supabase ist nicht konfiguriert.') }),
    signInGoogle,
    signOut: async () => {
      if (!client) return;
      if (saveTimer) { clearTimeout(saveTimer); await saveCloudNow(); }
      const { error } = await client.auth.signOut();
      if (error) throw error;
      publishAuth(null);
      if (window.TycoonGame) window.TycoonGame.refresh();
    },
    syncNow: saveCloudNow,
    loadCloudSave
  };

  window.addEventListener('tycoon-save-changed', queueCloudSave);
  window.addEventListener('tycoon-auth-changed', () => {
    if (window.TycoonGame) window.TycoonGame.refresh();
  });

  if (!configured) {
    setStatus('Lokal gespeichert');
    return;
  }
  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    console.error('Supabase JS library did not load.');
    setStatus('Cloud-Bibliothek nicht geladen', 'error');
    return;
  }

  client = window.supabase.createClient(url, key, {
    auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true, flowType: 'pkce' }
  });
  client.auth.getSession().then(({ data, error }) => {
    if (error) throw error;
    publishAuth(data.session?.user || null);
  }).catch(error => {
    console.error('Could not restore auth session:', error);
    setStatus('Konto konnte nicht geladen werden', 'error');
  });
  client.auth.onAuthStateChange((_event, session) => publishAuth(session?.user || null));
})();
