(function () {
  const URL_KEY = 'vertice_supabase_url';
  const ANON_KEY = 'vertice_supabase_anon_key';
  const USERS_LS = 'vertice_users_v1';
  const USER_PREFIX = 'vertice_demo_v1_user_';
  const PROFILE_PREFIX = 'vertice_profile_v1_';
  const SHARED_KEYS = ['leads', 'opportunities', 'clients', 'activities'];
  const TABLE_MAP = {
    leads: 'vertice_leads',
    opportunities: 'vertice_opportunities',
    clients: 'vertice_clients',
    activities: 'vertice_activities'
  };

  let client = null;
  let clientSignature = '';
  const state = {
    status: 'unconfigured', // unconfigured | connecting | connected | error
    lastSyncAt: '',
    lastError: ''
  };

  const getUrl = () => (window.VERTICE_CONFIG?.supabaseUrl || localStorage.getItem(URL_KEY) || '').trim().replace(/\/+$/, '');
  const getKey = () => (window.VERTICE_CONFIG?.supabaseAnonKey || localStorage.getItem(ANON_KEY) || '').trim();
  const isFromConfig = () => Boolean((window.VERTICE_CONFIG?.supabaseUrl || '').trim() && (window.VERTICE_CONFIG?.supabaseAnonKey || '').trim());

  function isValidUrl(u) {
    return /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(u) || /^https?:\/\/.+/i.test(u);
  }

  function isConfigured() {
    const u = getUrl();
    const k = getKey();
    return Boolean(u && k && isValidUrl(u) && window.supabase?.createClient);
  }

  function getClient() {
    if (!isConfigured()) return null;
    const u = getUrl();
    const k = getKey();
    const sig = u + '|' + k;
    if (!client || clientSignature !== sig) {
      client = window.supabase.createClient(u, k, {
        auth: { persistSession: false, autoRefreshToken: false }
      });
      clientSignature = sig;
    }
    return client;
  }

  function setCredentials(url, key) {
    const cleanUrl = String(url || '').trim().replace(/\/+$/, '');
    const cleanKey = String(key || '').trim();
    if (!cleanUrl || !/^https:\/\/.+\..+/i.test(cleanUrl)) {
      throw new Error('URL do projeto inválida. Exemplo: https://seu-projeto.supabase.co');
    }
    if (!cleanKey || cleanKey.length < 20) {
      throw new Error('Chave Anon/Publishable inválida.');
    }
    if (/service_role/i.test(cleanKey)) {
      throw new Error('Nunca utilize a chave service_role no navegador. Use a chave anon/public.');
    }
    localStorage.setItem(URL_KEY, cleanUrl);
    localStorage.setItem(ANON_KEY, cleanKey);
    client = null;
    clientSignature = '';
  }

  function clearCredentials() {
    localStorage.removeItem(URL_KEY);
    localStorage.removeItem(ANON_KEY);
    client = null;
    clientSignature = '';
    state.status = isConfigured() ? 'connecting' : 'unconfigured';
    state.lastError = '';
  }

  function readUserSpace(spaceId) {
    try {
      return JSON.parse(localStorage.getItem(USER_PREFIX + spaceId) || '{}') || {};
    } catch (e) {
      return {};
    }
  }

  function writeUserSpace(spaceId, data) {
    localStorage.setItem(USER_PREFIX + spaceId, JSON.stringify(data || {}));
  }

  function toRow(keyName, item, spaceId) {
    const { _space, ...clean } = item || {};
    const id = String(clean.id || '');
    const now = new Date().toISOString();
    if (keyName === 'leads') {
      return {
        id,
        space_id: spaceId,
        name: String(clean.name || ''),
        company: String(clean.company || ''),
        email: String(clean.email || ''),
        phone: String(clean.phone || ''),
        source: String(clean.source || ''),
        status: String(clean.status || 'novo'),
        stage: String(clean.stage || 'novo'),
        value: Number(clean.value || 0),
        priority: String(clean.priority || 'Média'),
        interest: String(clean.interest || ''),
        owner_id: String(clean.ownerId || ''),
        owner_name: String(clean.ownerName || ''),
        owner: String(clean.owner || ''),
        opportunity_id: String(clean.opportunityId || ''),
        created_by_id: String(clean.createdById || ''),
        created_by_name: String(clean.createdByName || ''),
        created_at: String(clean.createdAt || now),
        updated_by_name: String(clean.updatedByName || ''),
        updated_at: String(clean.updatedAt || ''),
        data: clean
      };
    }
    if (keyName === 'opportunities') {
      return {
        id,
        space_id: spaceId,
        title: String(clean.title || ''),
        company: String(clean.company || ''),
        contact: String(clean.contact || ''),
        email: String(clean.email || ''),
        phone: String(clean.phone || ''),
        value: Number(clean.value || 0),
        stage: String(clean.stage || 'novo'),
        date: String(clean.date || ''),
        source: String(clean.source || ''),
        priority: String(clean.priority || 'Média'),
        lead_id: String(clean.leadId || ''),
        client_id: String(clean.clientId || ''),
        owner_id: String(clean.ownerId || ''),
        owner_name: String(clean.ownerName || ''),
        owner: String(clean.owner || ''),
        created_by_id: String(clean.createdById || ''),
        created_by_name: String(clean.createdByName || ''),
        created_at: String(clean.createdAt || now),
        updated_by_name: String(clean.updatedByName || ''),
        updated_at: String(clean.updatedAt || ''),
        data: clean
      };
    }
    if (keyName === 'clients') {
      return {
        id,
        space_id: spaceId,
        name: String(clean.name || ''),
        type: String(clean.type || ''),
        document: String(clean.document || ''),
        segment: String(clean.segment || ''),
        phone: String(clean.phone || ''),
        email: String(clean.email || ''),
        owner: String(clean.owner || ''),
        owner_name: String(clean.ownerName || ''),
        created_by_id: String(clean.createdById || ''),
        created_by_name: String(clean.createdByName || ''),
        created_at: String(clean.createdAt || now),
        updated_by_name: String(clean.updatedByName || ''),
        updated_at: String(clean.updatedAt || ''),
        data: clean
      };
    }
    return {
      id,
      space_id: spaceId,
      title: String(clean.title || ''),
      notes: String(clean.notes || ''),
      date: String(clean.date || ''),
      time: String(clean.time || ''),
      type: String(clean.type || 'Tarefa'),
      related: String(clean.related || ''),
      owner: String(clean.owner || ''),
      status: String(clean.status || 'Agendada'),
      created_by_id: String(clean.createdById || ''),
      created_by_name: String(clean.createdByName || ''),
      created_at: String(clean.createdAt || now),
      updated_by_name: String(clean.updatedByName || ''),
      updated_at: String(clean.updatedAt || ''),
      data: clean
    };
  }

  function fromRow(row) {
    const base = row && typeof row.data === 'object' && row.data !== null ? { ...row.data } : {};
    if (row?.id && !base.id) base.id = row.id;
    return base;
  }

  function userToRow(u) {
    return {
      id: String(u.id),
      name: String(u.name || ''),
      email: String(u.email || '').trim().toLowerCase(),
      role: String(u.role || 'Comercial'),
      department: String(u.department || 'Comercial'),
      status: String(u.status || 'active'),
      password: String(u.password || 'ChangeMe123'),
      permissions: Array.isArray(u.permissions) ? u.permissions : [],
      created_at: u.createdAt || new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  function rowToUser(row) {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      department: row.department,
      status: row.status,
      password: row.password,
      permissions: Array.isArray(row.permissions) ? row.permissions : [],
      createdAt: row.created_at
    };
  }

  function listLocalSpaceIds() {
    const ids = new Set(['admin-001']);
    try {
      const users = JSON.parse(localStorage.getItem(USERS_LS) || '[]');
      if (Array.isArray(users)) users.forEach(u => u?.id && ids.add(u.id));
    } catch (e) {}
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(USER_PREFIX)) ids.add(k.slice(USER_PREFIX.length));
    }
    return [...ids];
  }

  async function pullAll() {
    const sb = getClient();
    if (!sb) {
      state.status = 'unconfigured';
      return false;
    }
    state.status = 'connecting';
    state.lastError = '';
    try {
      const [usersRes, profilesRes, leadsRes, oppsRes, clientsRes, actsRes, settingsRes] = await Promise.all([
        sb.from('vertice_users').select('*'),
        sb.from('vertice_profiles').select('*'),
        sb.from('vertice_leads').select('*'),
        sb.from('vertice_opportunities').select('*'),
        sb.from('vertice_clients').select('*'),
        sb.from('vertice_activities').select('*'),
        sb.from('vertice_settings').select('*')
      ]);

      const firstErr = [usersRes, profilesRes, leadsRes, oppsRes, clientsRes, actsRes, settingsRes].find(r => r.error)?.error;
      if (firstErr) throw firstErr;

      // 1. Usuários
      if (usersRes.data.length > 0) {
        localStorage.setItem(USERS_LS, JSON.stringify(usersRes.data.map(rowToUser)));
      } else {
        const localUsers = JSON.parse(localStorage.getItem(USERS_LS) || '[]');
        if (localUsers.length > 0) {
          await sb.from('vertice_users').upsert(localUsers.map(userToRow), { onConflict: 'id' });
        }
      }

      // 2. Perfis
      profilesRes.data.forEach(p => {
        if (!p.user_id) return;
        localStorage.setItem(PROFILE_PREFIX + p.user_id, JSON.stringify({
          name: p.name || '',
          role: p.role || '',
          department: p.department || '',
          email: p.email || '',
          phone: p.phone || '',
          photo: p.photo || ''
        }));
      });

      // 3. Coleções compartilhadas
      const tableResults = {
        leads: leadsRes.data,
        opportunities: oppsRes.data,
        clients: clientsRes.data,
        activities: actsRes.data
      };

      const spacesCache = {};
      const getSpace = id => (spacesCache[id] ||= readUserSpace(id));

      for (const keyName of SHARED_KEYS) {
        const rows = tableResults[keyName];
        if (rows.length > 0) {
          const bySpace = {};
          rows.forEach(r => {
            const sid = r.space_id || 'admin-001';
            (bySpace[sid] ||= []).push(fromRow(r));
          });
          const allSpaceIds = new Set([...listLocalSpaceIds(), ...Object.keys(bySpace)]);
          allSpaceIds.forEach(sid => {
            const spaceData = getSpace(sid);
            if (bySpace[sid]) {
              spaceData[keyName] = bySpace[sid];
            } else if (spaceData[keyName] !== undefined) {
              spaceData[keyName] = [];
            }
          });
        } else {
          // Se a tabela na Supabase estiver vazia, preserva e sobe os dados locais existentes
          const toPush = [];
          listLocalSpaceIds().forEach(sid => {
            const arr = getSpace(sid)[keyName];
            if (Array.isArray(arr) && arr.length > 0) {
              arr.forEach(item => toPush.push(toRow(keyName, item, sid)));
            }
          });
          if (toPush.length > 0) {
            await sb.from(TABLE_MAP[keyName]).upsert(toPush, { onConflict: 'id' });
          }
        }
      }

      // 4. Configurações
      if (settingsRes.data.length > 0) {
        settingsRes.data.forEach(s => {
          const spaceData = getSpace(s.space_id || 'admin-001');
          spaceData[s.key_name] = s.value;
        });
      }

      Object.entries(spacesCache).forEach(([sid, data]) => writeUserSpace(sid, data));

      state.status = 'connected';
      state.lastSyncAt = new Date().toISOString();
      state.lastError = '';
      return true;
    } catch (err) {
      state.status = 'error';
      state.lastError = err?.message || 'Falha ao conectar ao Supabase';
      console.warn('[VerticeSupabase] Erro no pullAll:', err);
      return false;
    }
  }

  async function syncShared(keyName, groups, spaceIds) {
    const sb = getClient();
    const table = TABLE_MAP[keyName];
    if (!sb || !table) return;
    try {
      const targetSpaces = Array.isArray(spaceIds) && spaceIds.length ? spaceIds : Object.keys(groups || {});
      for (const sid of targetSpaces) {
        const list = (groups && groups[sid]) || [];
        const rows = list.map(item => toRow(keyName, item, sid));
        if (rows.length > 0) {
          const { error: upErr } = await sb.from(table).upsert(rows, { onConflict: 'id' });
          if (upErr) throw upErr;
        }
        const { data: existing, error: selErr } = await sb.from(table).select('id').eq('space_id', sid);
        if (selErr) throw selErr;
        const keepIds = new Set(list.map(x => String(x.id)));
        const toDelete = (existing || []).map(x => String(x.id)).filter(id => !keepIds.has(id));
        if (toDelete.length > 0) {
          const { error: delErr } = await sb.from(table).delete().in('id', toDelete);
          if (delErr) throw delErr;
        }
      }
      state.status = 'connected';
      state.lastSyncAt = new Date().toISOString();
      state.lastError = '';
    } catch (err) {
      state.status = 'error';
      state.lastError = err?.message || 'Erro ao sincronizar ' + keyName;
      console.warn('[VerticeSupabase] Erro ao sincronizar ' + keyName + ':', err);
    }
  }

  async function syncSetting(spaceId, keyName, value) {
    const sb = getClient();
    if (!sb) return;
    try {
      const { error } = await sb.from('vertice_settings').upsert({
        space_id: spaceId || 'admin-001',
        key_name: keyName,
        value,
        updated_at: new Date().toISOString()
      }, { onConflict: 'space_id,key_name' });
      if (error) throw error;
      state.status = 'connected';
      state.lastSyncAt = new Date().toISOString();
      state.lastError = '';
    } catch (err) {
      state.status = 'error';
      state.lastError = err?.message || 'Erro ao salvar configuração';
      console.warn('[VerticeSupabase] Erro ao sincronizar configuração:', err);
    }
  }

  async function syncUser(user) {
    const sb = getClient();
    if (!sb || !user?.id) return;
    try {
      const { error } = await sb.from('vertice_users').upsert(userToRow(user), { onConflict: 'id' });
      if (error) throw error;
      state.status = 'connected';
      state.lastSyncAt = new Date().toISOString();
      state.lastError = '';
    } catch (err) {
      state.status = 'error';
      state.lastError = err?.message || 'Erro ao sincronizar usuário';
      console.warn('[VerticeSupabase] Erro ao sincronizar usuário:', err);
    }
  }

  async function syncProfile(userId, profile) {
    const sb = getClient();
    if (!sb || !userId) return;
    try {
      const { error } = await sb.from('vertice_profiles').upsert({
        user_id: userId,
        name: String(profile?.name || ''),
        role: String(profile?.role || ''),
        department: String(profile?.department || ''),
        email: String(profile?.email || ''),
        phone: String(profile?.phone || ''),
        photo: String(profile?.photo || ''),
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });
      if (error) throw error;
      state.status = 'connected';
      state.lastSyncAt = new Date().toISOString();
      state.lastError = '';
    } catch (err) {
      state.status = 'error';
      state.lastError = err?.message || 'Erro ao sincronizar perfil';
      console.warn('[VerticeSupabase] Erro ao sincronizar perfil:', err);
    }
  }

  async function pushLocalToCloud() {
    const sb = getClient();
    if (!sb) throw new Error('Supabase não está configurado.');

    const users = JSON.parse(localStorage.getItem(USERS_LS) || '[]');
    if (Array.isArray(users) && users.length > 0) {
      const { error } = await sb.from('vertice_users').upsert(users.map(userToRow), { onConflict: 'id' });
      if (error) throw error;
    }

    const spaceIds = listLocalSpaceIds();
    for (const sid of spaceIds) {
      const profRaw = localStorage.getItem(PROFILE_PREFIX + sid);
      if (profRaw) {
        try {
          await syncProfile(sid, JSON.parse(profRaw));
        } catch (e) {}
      }
      const spaceData = readUserSpace(sid);
      for (const keyName of SHARED_KEYS) {
        if (Array.isArray(spaceData[keyName]) && spaceData[keyName].length > 0) {
          const rows = spaceData[keyName].map(item => toRow(keyName, item, sid));
          const { error } = await sb.from(TABLE_MAP[keyName]).upsert(rows, { onConflict: 'id' });
          if (error) throw error;
        }
      }
      for (const [k, v] of Object.entries(spaceData)) {
        if (!SHARED_KEYS.includes(k)) {
          await syncSetting(sid, k, v);
        }
      }
    }

    state.status = 'connected';
    state.lastSyncAt = new Date().toISOString();
    state.lastError = '';
    return true;
  }

  async function testConnection(url, key) {
    if (!window.supabase?.createClient) {
      throw new Error('Biblioteca do Supabase não foi carregada. Verifique sua conexão com a internet.');
    }
    const cleanUrl = String(url || '').trim().replace(/\/+$/, '');
    const cleanKey = String(key || '').trim();
    const tmp = window.supabase.createClient(cleanUrl, cleanKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { error } = await tmp.from('vertice_users').select('id').limit(1);
    if (error) {
      if (error.code === '42P01' || error.code === 'PGRST205' || /relation .* does not exist/i.test(error.message || '')) {
        throw new Error('Conexão OK, mas as tabelas ainda não foram criadas. Execute o arquivo supabase/schema.sql no SQL Editor do Supabase.');
      }
      throw new Error(error.message || 'Falha ao validar conexão com o Supabase.');
    }
    return true;
  }

  async function init() {
    if (!isConfigured()) {
      state.status = 'unconfigured';
      return false;
    }
    const timeout = new Promise(resolve => setTimeout(() => resolve('timeout'), 5000));
    const result = await Promise.race([pullAll(), timeout]);
    if (result === 'timeout') {
      state.status = 'error';
      state.lastError = 'Tempo limite de conexão atingido (usando cache local).';
      return false;
    }
    return Boolean(result);
  }

  window.VerticeSupabase = {
    init,
    pullAll,
    pushLocalToCloud,
    syncShared,
    syncSetting,
    syncUser,
    syncProfile,
    testConnection,
    setCredentials,
    clearCredentials,
    isConfigured,
    isFromConfig,
    getUrl,
    getKey,
    getStatus: () => ({ ...state })
  };
})();
