/**
 * ==========================================================================
 * HAYOTIY FAN — ASOSIY INTERAKTIV MANTIQ VA AUTH (app.js)
 * ==========================================================================
 * Modulli ES6+ Vanilla JavaScript arxitekturasi:
 *   1. CryptoUtil          — SHA-256 (Web Crypto + sof JS fallback file:// uchun)
 *   2. CustomContentStore  — Admin qo‘shgan fan/savol/NPC rasmlarini birlashtirish
 *   3. ConfettiFX/ToastFX  — Konfetti va bildirishnomalar
 *   4. ProfileStore        — Ko‘p foydalanuvchili Auth (localStorage), XP, 6 daraja, 10 nishon
 *   5. AuthModal           — Ro‘yxatdan o‘tish, Kirish va Mehmon rejimi
 *   6. ThemeManager        — Yorqin / To‘q mavzu
 *   7. NavigationModule    — Navigatsiya va mobil menyu
 *   8. ProfessionsModule   — «Nimaga kerak?» kasblar bo‘limi
 *   9. SubjectsModule      — 8 ta faol fan (+ maxsus fanlar) katalogi
 *  10. QuestEngine         — 48 ta ssenariy (+ maxsus savollar), qidiruv, filtr, klaviatura
 *  11. ProfileModal        — Shaxsiy kabinet, avatar, sertifikat va PNG eksport
 *  12. Integratsiya        — game.js, lab.js va admin.js bilan jonli bog‘lanish
 */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
   * YORDAMCHI FUNKSIYALAR
   * ------------------------------------------------------------------------ */
  const Storage = {
    get(key, fallback = null) {
      try {
        const value = window.localStorage.getItem(key);
        return value !== null ? value : fallback;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch {
        // Ignore quota / private mode errors
      }
    }
  };

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getLocalDateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getDaysDiff(dateKeyA, dateKeyB) {
    const [ya, ma, da] = dateKeyA.split('-').map(Number);
    const [yb, mb, db] = dateKeyB.split('-').map(Number);
    return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86400000);
  }

  function getAllQuestsFlat(data) {
    const list = [];
    (data.subjects || []).forEach((sub) => {
      const items = (data.questsBySubject && data.questsBySubject[sub.questsKey]) || [];
      items.forEach((q) => list.push(q));
    });
    return list;
  }

  /* ------------------------------------------------------------------------
   * 1. SHA-256 XESHLASH (Web Crypto API + file:// uchun sof JS fallback)
   * ------------------------------------------------------------------------ */
  function sha256Fallback(ascii) {
    const utf8 = unescape(encodeURIComponent(ascii));
    const rightRotate = (v, a) => (v >>> a) | (v << (32 - a));
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    const lengthProperty = 'length';
    let i;
    let j;
    let result = '';
    const words = [];
    const asciiBitLength = utf8[lengthProperty] * 8;
    const hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};

    for (let candidate = 2; primeCounter < 64; candidate += 1) {
      if (!isComposite[candidate]) {
        for (i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
        primeCounter += 1;
      }
    }

    let str = `${utf8}\x80`;
    while ((str[lengthProperty] % 64) - 56) str += '\x00';
    for (i = 0; i < str[lengthProperty]; i += 1) {
      j = str.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words[lengthProperty]] = (asciiBitLength / maxWord) | 0;
    words[words[lengthProperty]] = asciiBitLength;

    for (j = 0; j < words[lengthProperty]; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (i = 0; i < 64; i += 1) {
        const w15 = w[i - 15];
        const w2 = w[i - 2];
        const a = hash[0];
        const e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (i = 0; i < 8; i += 1) hash[i] = (hash[i] + oldHash[i]) | 0;
    }

    for (i = 0; i < 8; i += 1) {
      for (j = 3; j + 1; j -= 1) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? 0 : '') + b.toString(16);
      }
    }
    return result;
  }

  async function sha256(message) {
    const text = String(message ?? '');
    try {
      if (window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
        const data = new TextEncoder().encode(text);
        const buf = await window.crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
      }
    } catch {
      // Fall through to pure JS SHA-256
    }
    return sha256Fallback(text);
  }

  window.HayotiyCrypto = { sha256 };

  /* ------------------------------------------------------------------------
   * 2. MAXSUS KONTENT (ADMIN PANEL ORQALI QO‘SHILGAN) VA LIVE DATA
   * ------------------------------------------------------------------------ */
  class CustomContentStore {
    constructor(baseData) {
      this.baseData = baseData;
      this.key = 'hayotiyfan_custom_content_v1';
    }

    defaultPayload() {
      return {
        subjects: [],
        quests: [],
        npcImages: {} // envId -> base64 string
      };
    }

    load() {
      const raw = Storage.get(this.key);
      if (!raw) return this.defaultPayload();
      try {
        const parsed = JSON.parse(raw);
        return {
          subjects: Array.isArray(parsed.subjects) ? parsed.subjects : [],
          quests: Array.isArray(parsed.quests) ? parsed.quests : [],
          npcImages: parsed.npcImages && typeof parsed.npcImages === 'object' ? parsed.npcImages : {}
        };
      } catch {
        return this.defaultPayload();
      }
    }

    save(payload) {
      Storage.set(this.key, JSON.stringify(payload));
    }

    addSubject(sub) {
      const data = this.load();
      data.subjects.push(sub);
      this.save(data);
    }

    removeSubject(id) {
      const data = this.load();
      data.subjects = data.subjects.filter((s) => s.id !== id);
      data.quests = data.quests.filter((q) => q.subject !== id);
      this.save(data);
    }

    addQuest(q) {
      const data = this.load();
      data.quests.push(q);
      this.save(data);
    }

    removeQuest(id) {
      const data = this.load();
      data.quests = data.quests.filter((q) => q.id !== id);
      this.save(data);
    }

    setNpcImage(envId, base64) {
      const data = this.load();
      if (base64) data.npcImages[envId] = base64;
      else delete data.npcImages[envId];
      this.save(data);
    }

    exportJson() {
      return this.load();
    }

    importJson(obj) {
      const clean = {
        subjects: Array.isArray(obj?.subjects) ? obj.subjects : [],
        quests: Array.isArray(obj?.quests) ? obj.quests : [],
        npcImages: obj?.npcImages && typeof obj.npcImages === 'object' ? obj.npcImages : {}
      };
      this.save(clean);
    }

    clearAll() {
      this.save(this.defaultPayload());
    }

    buildLiveData() {
      const custom = this.load();
      const liveEnvs = (this.baseData.environments || []).map((e) => ({
        ...e,
        npcImage: custom.npcImages[e.id] || e.npcImage || ''
      }));

      const liveSubjects = [
        ...(this.baseData.subjects || []).map((s) => ({ ...s })),
        ...custom.subjects.map((s) => ({ ...s }))
      ];

      const liveQuestsBySub = {};
      Object.entries(this.baseData.questsBySubject || {}).forEach(([k, arr]) => {
        liveQuestsBySub[k] = arr.map((q) => ({ ...q }));
      });
      custom.subjects.forEach((s) => {
        if (!liveQuestsBySub[s.questsKey]) liveQuestsBySub[s.questsKey] = [];
      });
      custom.quests.forEach((q) => {
        if (!liveQuestsBySub[q.subject]) liveQuestsBySub[q.subject] = [];
        liveQuestsBySub[q.subject].push({ ...q });
      });

      const live = {
        avatars: this.baseData.avatars || [],
        levels: this.baseData.levels || [],
        badges: this.baseData.badges || [],
        professions: this.baseData.professions || [],
        environments: liveEnvs,
        subjects: liveSubjects,
        questsBySubject: liveQuestsBySub
      };
      window.LiveData = live;
      return live;
    }
  }

  /* ------------------------------------------------------------------------
   * 3. KONFETTI VA TOAST EFFEKTLARI
   * ------------------------------------------------------------------------ */
  class ConfettiFX {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext('2d') : null;
      this.particles = [];
      this.rafId = null;
      this.colors = ['#10b981', '#34d399', '#6366f1', '#f59e0b', '#ec4899', '#38bdf8'];
      this.resize = this.resize.bind(this);
      this.tick = this.tick.bind(this);
      if (this.canvas) {
        this.resize();
        window.addEventListener('resize', this.resize, { passive: true });
      }
    }

    resize() {
      if (!this.canvas) return;
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }

    burst(power = 'normal') {
      if (!this.ctx || !this.canvas) return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const count = power === 'big' ? 110 : 48;
      const originX = this.canvas.width / 2;
      const originY = power === 'big' ? this.canvas.height * 0.35 : this.canvas.height * 0.45;
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (power === 'big' ? 5 : 3.5) + Math.random() * 8;
        this.particles.push({
          x: originX + (Math.random() - 0.5) * 80,
          y: originY + (Math.random() - 0.5) * 30,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (power === 'big' ? 5.5 : 4),
          size: 5 + Math.random() * 6,
          color: this.colors[Math.floor(Math.random() * this.colors.length)],
          rotation: Math.random() * 360,
          vr: (Math.random() - 0.5) * 12,
          alpha: 1,
          gravity: 0.22 + Math.random() * 0.1
        });
      }
      if (!this.rafId) this.rafId = window.requestAnimationFrame(this.tick);
    }

    tick() {
      if (!this.ctx || !this.canvas) return;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.particles = this.particles.filter((p) => p.alpha > 0.04 && p.y < this.canvas.height + 30);
      this.particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.99;
        p.rotation += p.vr;
        p.alpha -= 0.013;
        this.ctx.save();
        this.ctx.globalAlpha = Math.max(0, p.alpha);
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate((p.rotation * Math.PI) / 180);
        this.ctx.fillStyle = p.color;
        this.ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        this.ctx.restore();
      });
      if (this.particles.length > 0) this.rafId = window.requestAnimationFrame(this.tick);
      else {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.rafId = null;
      }
    }
  }

  class ToastFX {
    constructor() {
      this.el = document.getElementById('achievementToast');
      this.iconEl = document.getElementById('toastIcon');
      this.kickerEl = document.getElementById('toastKicker');
      this.titleEl = document.getElementById('toastTitle');
      this.queue = [];
      this.showing = false;
      this.timer = null;
    }

    show(icon, kicker, title) {
      if (!this.el) return;
      this.queue.push({ icon, kicker, title });
      if (!this.showing) this.next();
    }

    next() {
      if (!this.queue.length) {
        this.showing = false;
        return;
      }
      this.showing = true;
      const item = this.queue.shift();
      this.iconEl.textContent = item.icon;
      this.kickerEl.textContent = item.kicker;
      this.titleEl.textContent = item.title;
      this.el.removeAttribute('hidden');
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        this.el.setAttribute('hidden', '');
        setTimeout(() => this.next(), 220);
      }, 3400);
    }
  }

  /* ------------------------------------------------------------------------
   * 4. KO‘P FOYDALANUVCHILI PROFIL (AUTH) VA GAMIFIKATSIYA (localStorage)
   * ------------------------------------------------------------------------ */
  class ProfileStore {
    constructor(getData, confetti, toast) {
      this.getData = getData;
      this.confetti = confetti;
      this.toast = toast;
      this.usersKey = 'hayotiyfan_users_v1';
      this.sessionKey = 'hayotiyfan_session_v1';
      this.guestKey = 'hayotiyfan_guest_v1';
      this.listeners = new Set();

      this.session = this.loadSession();
      this.state = this.loadActiveProgress();
      this.updateDailyStreak();
      this.save();
    }

    defaultProgress(name = 'Mehmon', avatarId = 'student') {
      return {
        name,
        avatarId,
        totalXp: 0,
        solvedQuests: {},
        currentCorrectStreak: 0,
        bestStreak: 0,
        dailyStreak: { count: 1, lastDate: getLocalDateKey() },
        simUsed: {},
        visitedNpcs: [],
        unlockedBadges: [],
        certCode: `HF-${Math.floor(1000 + Math.random() * 9000)}`
      };
    }

    normalizeProgress(raw, fallbackName = 'Mehmon', fallbackAvatar = 'student') {
      const def = this.defaultProgress(fallbackName, fallbackAvatar);
      if (!raw || typeof raw !== 'object') return def;
      return {
        ...def,
        ...raw,
        solvedQuests: raw.solvedQuests && typeof raw.solvedQuests === 'object' ? raw.solvedQuests : {},
        simUsed: raw.simUsed && typeof raw.simUsed === 'object' ? raw.simUsed : {},
        visitedNpcs: Array.isArray(raw.visitedNpcs) ? raw.visitedNpcs : [],
        unlockedBadges: Array.isArray(raw.unlockedBadges) ? raw.unlockedBadges : [],
        dailyStreak: raw.dailyStreak && typeof raw.dailyStreak === 'object' ? raw.dailyStreak : def.dailyStreak
      };
    }

    getUsers() {
      const raw = Storage.get(this.usersKey);
      if (!raw) return {};
      try {
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch {
        return {};
      }
    }

    saveUsers(users) {
      Storage.set(this.usersKey, JSON.stringify(users));
    }

    loadSession() {
      const raw = Storage.get(this.sessionKey);
      if (!raw) return { mode: 'guest', username: null };
      try {
        const s = JSON.parse(raw);
        if (s?.mode === 'user' && s.username) {
          const users = this.getUsers();
          if (users[s.username]) return { mode: 'user', username: s.username };
        }
      } catch {
        // fallback guest
      }
      return { mode: 'guest', username: null };
    }

    saveSession() {
      Storage.set(this.sessionKey, JSON.stringify(this.session));
    }

    loadActiveProgress() {
      if (this.session.mode === 'user' && this.session.username) {
        const users = this.getUsers();
        const u = users[this.session.username];
        if (u) {
          return this.normalizeProgress(u.progress, u.name, u.avatarId || 'student');
        }
      }
      const rawGuest = Storage.get(this.guestKey);
      if (!rawGuest) return this.defaultProgress('Mehmon', 'student');
      try {
        return this.normalizeProgress(JSON.parse(rawGuest), 'Mehmon', 'student');
      } catch {
        return this.defaultProgress('Mehmon', 'student');
      }
    }

    save() {
      if (this.session.mode === 'user' && this.session.username) {
        const users = this.getUsers();
        if (users[this.session.username]) {
          users[this.session.username].name = this.state.name;
          users[this.session.username].avatarId = this.state.avatarId;
          users[this.session.username].progress = this.state;
          this.saveUsers(users);
        }
      } else {
        Storage.set(this.guestKey, JSON.stringify(this.state));
      }
    }

    /* ---- AUTH METODLARI ---- */
    async register({ name, username, password, avatarId }) {
      const cleanUser = String(username || '').trim().toLowerCase();
      const cleanName = String(name || '').trim().slice(0, 30);
      if (!cleanName) return { ok: false, error: 'Ismingizni kiriting.' };
      if (!/^[a-z0-9_.-]{3,20}$/.test(cleanUser)) {
        return { ok: false, error: 'Username 3–20 ta lotin harf, raqam yoki _ dan iborat bo‘lsin.' };
      }
      if (String(password || '').length < 4) {
        return { ok: false, error: 'Parol kamida 4 ta belgidan iborat bo‘lsin.' };
      }
      const users = this.getUsers();
      if (users[cleanUser]) {
        return { ok: false, error: 'Bu username allaqachon band. Boshqasini tanlang.' };
      }

      const passHash = await sha256(password);
      // Mehmondagi mavjud progressni yangi akkauntga ko‘chiramiz (agar ball bo‘lsa)
      const startProgress =
        this.session.mode === 'guest' && (this.state.totalXp > 0 || Object.keys(this.state.solvedQuests).length > 0)
          ? { ...this.state, name: cleanName, avatarId: avatarId || 'student' }
          : this.defaultProgress(cleanName, avatarId || 'student');

      users[cleanUser] = {
        username: cleanUser,
        name: cleanName,
        avatarId: avatarId || 'student',
        passHash,
        createdAt: getLocalDateKey(),
        progress: startProgress
      };
      this.saveUsers(users);

      this.session = { mode: 'user', username: cleanUser };
      this.saveSession();
      this.state = this.normalizeProgress(startProgress, cleanName, avatarId || 'student');
      this.save();
      this.emit();
      this.toast?.show('🎉', 'Xush kelibsiz!', `${cleanName}, akkauntingiz yaratildi!`);
      return { ok: true };
    }

    async login({ username, password }) {
      const cleanUser = String(username || '').trim().toLowerCase();
      const users = this.getUsers();
      const record = users[cleanUser];
      if (!record) return { ok: false, error: 'Bunday username topilmadi.' };
      const hash = await sha256(password);
      if (hash !== record.passHash) return { ok: false, error: 'Parol noto‘g‘ri!' };

      // Avval joriy sessiyani saqlab qo‘yamiz
      this.save();

      this.session = { mode: 'user', username: cleanUser };
      this.saveSession();
      this.state = this.normalizeProgress(record.progress, record.name, record.avatarId || 'student');
      this.updateDailyStreak();
      this.save();
      this.emit();
      this.toast?.show('👋', 'Qaytganingizdan xursandmiz!', `${this.state.name} · ${this.state.totalXp} XP tiklandi`);
      return { ok: true };
    }

    logout() {
      // Progressni user yozuviga saqlab qolamiz, so‘ng mehmon rejimiga o‘tamiz
      this.save();
      this.session = { mode: 'guest', username: null };
      this.saveSession();
      this.state = this.loadActiveProgress();
      this.emit();
      this.toast?.show('👤', 'Akkauntdan chiqildi', 'Natijalaringiz saqlanib qoldi — qayta kirsangiz tiklanadi!');
    }

    continueAsGuest() {
      this.save();
      this.session = { mode: 'guest', username: null };
      this.saveSession();
      this.state = this.loadActiveProgress();
      this.emit();
    }

    isLoggedIn() {
      return this.session.mode === 'user' && Boolean(this.session.username);
    }

    /* ---- OBUNA VA GAMIFIKATSIYA ---- */
    subscribe(fn) {
      this.listeners.add(fn);
      fn(this.getSnapshot());
      return () => this.listeners.delete(fn);
    }

    emit() {
      const snap = this.getSnapshot();
      this.listeners.forEach((fn) => fn(snap));
    }

    updateDailyStreak() {
      const today = getLocalDateKey();
      const last = this.state.dailyStreak?.lastDate;
      if (!last) {
        this.state.dailyStreak = { count: 1, lastDate: today };
        return;
      }
      const diff = getDaysDiff(last, today);
      if (diff === 1) {
        this.state.dailyStreak = { count: (this.state.dailyStreak.count || 0) + 1, lastDate: today };
      } else if (diff > 1 || diff < 0) {
        this.state.dailyStreak = { count: 1, lastDate: today };
      }
    }

    getLevelInfo(xp = this.state.totalXp) {
      const levels = this.getData().levels || [];
      let current = levels[0] || { level: 1, name: 'Kuzatuvchi', icon: '👀', minXp: 0 };
      let next = null;
      for (let i = 0; i < levels.length; i += 1) {
        if (xp >= levels[i].minXp) {
          current = levels[i];
          next = levels[i + 1] || null;
        }
      }
      let progressPct = 100;
      let ratioText = `${xp} XP (Maksimal daraja!)`;
      if (next) {
        const span = Math.max(1, next.minXp - current.minXp);
        const done = Math.max(0, xp - current.minXp);
        progressPct = Math.min(100, Math.round((done / span) * 100));
        ratioText = `${xp} / ${next.minXp} XP`;
      }
      return { current, next, progressPct, ratioText };
    }

    getSnapshot() {
      const data = this.getData();
      const allQuests = getAllQuestsFlat(data);
      const solvedCount = Object.keys(this.state.solvedQuests).length;
      return {
        state: this.state,
        session: this.session,
        solvedCount,
        totalQuests: allQuests.length,
        levelInfo: this.getLevelInfo()
      };
    }

    setName(rawName) {
      const clean = String(rawName || '').trim().slice(0, 28);
      this.state.name = clean || 'Mehmon';
      this.save();
      this.emit();
    }

    setAvatar(avatarId) {
      this.state.avatarId = avatarId;
      this.save();
      this.emit();
    }

    addXp(amount) {
      if (amount <= 0) return;
      const beforeLevel = this.getLevelInfo(this.state.totalXp).current.level;
      this.state.totalXp += amount;
      const afterInfo = this.getLevelInfo(this.state.totalXp);
      if (afterInfo.current.level > beforeLevel) {
        this.confetti?.burst('big');
        this.toast?.show(
          afterInfo.current.icon,
          `🎉 Daraja oshdi! ${afterInfo.current.level}-daraja`,
          `${afterInfo.current.name} darajasiga yetdingiz!`
        );
      }
    }

    recordQuestOutcome(quest, status, selectedIndex, points) {
      const alreadySolved = Boolean(this.state.solvedQuests[quest.id]);
      if (status === 'correct') {
        this.state.currentCorrectStreak += 1;
        if (this.state.currentCorrectStreak > this.state.bestStreak) {
          this.state.bestStreak = this.state.currentCorrectStreak;
        }
      } else {
        this.state.currentCorrectStreak = 0;
      }

      let awarded = 0;
      if (!alreadySolved) {
        this.state.solvedQuests[quest.id] = {
          status,
          selectedIndex,
          points,
          subject: quest.subject,
          env: quest.env
        };
        awarded = points;
        this.addXp(points);
      }

      this.evaluateBadges();
      this.save();
      this.emit();
      return { alreadySolved, awarded };
    }

    recordWrongAttempt() {
      this.state.currentCorrectStreak = 0;
      this.save();
      this.emit();
    }

    markSimulatorUsed(labId) {
      if (this.state.simUsed[labId]) return false;
      this.state.simUsed[labId] = true;
      this.addXp(10);
      this.toast?.show('🔬', 'Laboratoriya bonusi +10 XP', 'Jonli tajriba xonasi sinaldi!');
      this.evaluateBadges();
      this.save();
      this.emit();
      return true;
    }

    markNpcVisited(envId) {
      if (!Array.isArray(this.state.visitedNpcs)) this.state.visitedNpcs = [];
      if (this.state.visitedNpcs.includes(envId)) return;
      this.state.visitedNpcs.push(envId);
      this.evaluateBadges();
      this.save();
      this.emit();
    }

    unlockBadge(badgeId) {
      if (this.state.unlockedBadges.includes(badgeId)) return;
      const badge = (this.getData().badges || []).find((b) => b.id === badgeId);
      if (!badge) return;
      this.state.unlockedBadges.push(badgeId);
      this.confetti?.burst('big');
      this.toast?.show(badge.icon, 'Yangi nishon ochildi!', badge.title);
    }

    evaluateBadges() {
      const data = this.getData();
      const allQuests = getAllQuestsFlat(data);
      const solved = this.state.solvedQuests;
      const solvedIds = Object.keys(solved);

      // 1. Ilk suhbat
      if (solvedIds.length >= 1) this.unlockBadge('first_talk');

      // 2. Bozor qiroli: barcha Bozor kvestlari to‘g‘ri
      const bozorQuests = allQuests.filter((q) => q.env === 'bozor');
      if (bozorQuests.length && bozorQuests.every((q) => solved[q.id]?.status === 'correct')) {
        this.unlockBadge('market_king');
      }

      // 3. Chegirma ovchisi: chegirma savoli yoki Moliya lab
      if (solved['math-bozor-discount']?.status === 'correct' || this.state.simUsed.finance) {
        this.unlockBadge('discount_hunter');
      }

      // 4. Xatosiz seriya: ketma-ket 3+
      if (this.state.bestStreak >= 3) this.unlockBadge('flawless_streak');

      // 5. Ilm izlovchi: kamida 1 marta 3 bosqichli dars
      if (Object.values(solved).some((v) => v.status === 'learned')) {
        this.unlockBadge('curious_learner');
      }

      // 6. Laboratoriya ustozi: barcha 4 jonli laboratoriya
      if (['electric', 'chemistry', 'geometry', 'finance'].every((k) => Boolean(this.state.simUsed[k]))) {
        this.unlockBadge('lab_master');
      }

      // 7. Shaharcha sayyohi: 6 ta hudud NPC’lari
      const allEnvIds = (data.environments || []).map((e) => e.id);
      if (allEnvIds.length && allEnvIds.every((id) => (this.state.visitedNpcs || []).includes(id))) {
        this.unlockBadge('town_explorer');
      }

      // 8. Sakkiz fan qahramoni
      const base8 = ['math', 'physics', 'chemistry', 'biology', 'cs_ai', 'economics', 'geography', 'logic'];
      const solvedSubs = new Set(Object.values(solved).map((v) => v.subject));
      if (base8.every((s) => solvedSubs.has(s))) {
        this.unlockBadge('eight_subjects');
      }

      // 9. Moliya himoyachisi
      const moliyaQuests = allQuests.filter((q) => q.env === 'moliya');
      if (moliyaQuests.length && moliyaQuests.every((q) => solved[q.id]?.status === 'correct')) {
        this.unlockBadge('finance_shield');
      }

      // 10. HayotiyFan Afsonasi: 32+ kvest yoki 5-daraja
      if (solvedIds.length >= 32 || this.getLevelInfo().current.level >= 5) {
        this.unlockBadge('grand_expert');
      }
    }

    resetAll() {
      const keepName = this.state.name;
      const keepAvatar = this.state.avatarId;
      this.state = this.defaultProgress(keepName, keepAvatar);
      this.save();
      this.emit();
    }
  }

  /* ------------------------------------------------------------------------
   * 5. AUTH MODALI (KIRISH / RO‘YXATDAN O‘TISH / MEHMON)
   * ------------------------------------------------------------------------ */
  class AuthModal {
    constructor(getData, profileStore) {
      this.getData = getData;
      this.profileStore = profileStore;
      this.modal = document.getElementById('authModal');
      this.closeBtn = document.getElementById('authCloseBtn');
      this.alertEl = document.getElementById('authAlert');
      this.loginForm = document.getElementById('loginForm');
      this.regForm = document.getElementById('registerForm');
      this.tabs = document.querySelectorAll('[data-auth-tab]');
      this.avatarPicker = document.getElementById('regAvatarPicker');
      this.selectedAvatar = 'student';

      this.renderAvatarPicker();
      this.bindEvents();
    }

    renderAvatarPicker() {
      if (!this.avatarPicker) return;
      const avatars = this.getData().avatars || [];
      this.avatarPicker.innerHTML = avatars
        .map((a) => `
          <button type="button" class="avatar-option${a.id === this.selectedAvatar ? ' selected' : ''}" data-pick-av="${a.id}">
            <span class="av-emoji">${a.emoji}</span>
            <span>${escapeHtml(a.label)}</span>
          </button>
        `)
        .join('');
      this.avatarPicker.querySelectorAll('[data-pick-av]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.selectedAvatar = btn.dataset.pickAv;
          this.renderAvatarPicker();
        });
      });
    }

    bindEvents() {
      ['headerAuthBtn', 'mobileAuthBtn'].forEach((id) => {
        document.getElementById(id)?.addEventListener('click', () => {
          if (this.profileStore.isLoggedIn() && id === 'headerAuthBtn') {
            this.profileStore.logout();
          } else {
            this.open('login');
          }
        });
      });

      this.closeBtn?.addEventListener('click', () => this.close());
      this.modal?.addEventListener('click', (e) => {
        if (e.target === this.modal) this.close();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.modal && !this.modal.hasAttribute('hidden')) this.close();
      });

      this.tabs.forEach((t) => {
        t.addEventListener('click', () => this.switchTab(t.dataset.authTab));
      });

      this.loginForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const res = await this.profileStore.login({
          username: document.getElementById('loginUsername').value,
          password: document.getElementById('loginPassword').value
        });
        if (res.ok) {
          this.loginForm.reset();
          this.close();
        } else {
          this.showAlert(res.error);
        }
      });

      this.regForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const res = await this.profileStore.register({
          name: document.getElementById('regName').value,
          username: document.getElementById('regUsername').value,
          password: document.getElementById('regPassword').value,
          avatarId: this.selectedAvatar
        });
        if (res.ok) {
          this.regForm.reset();
          this.close();
        } else {
          this.showAlert(res.error);
        }
      });

      document.getElementById('continueAsGuestBtn')?.addEventListener('click', () => {
        this.profileStore.continueAsGuest();
        this.close();
      });
    }

    switchTab(tab) {
      this.tabs.forEach((t) => {
        const active = t.dataset.authTab === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      this.alertEl?.setAttribute('hidden', '');
      if (tab === 'login') {
        this.loginForm?.removeAttribute('hidden');
        this.regForm?.setAttribute('hidden', '');
      } else {
        this.loginForm?.setAttribute('hidden', '');
        this.regForm?.removeAttribute('hidden');
      }
    }

    showAlert(msg) {
      if (!this.alertEl) return;
      this.alertEl.textContent = msg;
      this.alertEl.removeAttribute('hidden');
    }

    open(tab = 'login') {
      this.switchTab(tab);
      this.modal?.removeAttribute('hidden');
      this.closeBtn?.focus();
    }

    close() {
      this.modal?.setAttribute('hidden', '');
    }
  }

  /* ------------------------------------------------------------------------
   * 6. MAVZU BOSHQARUVCHISI (LIGHT / DARK)
   * ------------------------------------------------------------------------ */
  class ThemeManager {
    constructor(toggleBtn) {
      this.toggleBtn = toggleBtn;
      this.storageKey = 'hayotiyfan_theme';
      this.init();
    }

    init() {
      const savedTheme = Storage.get(this.storageKey);
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));
      this.toggleBtn?.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        this.applyTheme(next);
        Storage.set(this.storageKey, next);
      });
    }

    applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      if (this.toggleBtn) {
        const label = theme === 'dark' ? 'Yorqin mavzuga o‘tish' : 'To‘q mavzuga o‘tish';
        this.toggleBtn.setAttribute('aria-label', label);
        this.toggleBtn.setAttribute('title', label);
      }
    }
  }

  /* ------------------------------------------------------------------------
   * 7. NAVIGATSIYA VA MOBIL MENYU
   * ------------------------------------------------------------------------ */
  class NavigationModule {
    constructor() {
      this.menuBtn = document.getElementById('mobileMenuBtn');
      this.drawer = document.getElementById('mobileDrawer');
      this.heroStartBtn = document.getElementById('heroStartBtn');
      this.questArena = document.getElementById('questArena');
      this.init();
    }

    init() {
      if (this.menuBtn && this.drawer) {
        this.menuBtn.addEventListener('click', () => {
          if (this.drawer.hasAttribute('hidden')) {
            this.drawer.removeAttribute('hidden');
            this.menuBtn.setAttribute('aria-expanded', 'true');
          } else this.closeDrawer();
        });
        this.drawer.querySelectorAll('a, button').forEach((item) => {
          item.addEventListener('click', () => this.closeDrawer());
        });
      }
      if (this.heroStartBtn && this.questArena) {
        this.heroStartBtn.addEventListener('click', () => {
          this.questArena.classList.remove('pulse-focus');
          void this.questArena.offsetWidth;
          this.questArena.classList.add('pulse-focus');
        });
      }
    }

    closeDrawer() {
      if (!this.drawer || !this.menuBtn) return;
      this.drawer.setAttribute('hidden', '');
      this.menuBtn.setAttribute('aria-expanded', 'false');
    }
  }

  /* ------------------------------------------------------------------------
   * 8. «NIMAGA KERAK?» — KASBLAR VA ROLLAR
   * ------------------------------------------------------------------------ */
  class ProfessionsModule {
    constructor(professions) {
      this.professions = professions || [];
      this.gridEl = document.getElementById('professionsGrid');
      this.spotlightEl = document.getElementById('professionSpotlight');
      this.activeId = this.professions[0]?.id || null;
      if (this.gridEl && this.spotlightEl && this.professions.length) {
        this.renderTabs();
        this.renderSpotlight();
      }
    }

    renderTabs() {
      this.gridEl.innerHTML = '';
      this.professions.forEach((prof) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `profession-tab${prof.id === this.activeId ? ' active' : ''}`;
        btn.setAttribute('aria-pressed', String(prof.id === this.activeId));
        btn.innerHTML = `
          <span class="prof-emoji" aria-hidden="true">${prof.emoji}</span>
          <span class="prof-title">${escapeHtml(prof.title)}</span>
          <span class="prof-role-tag">${escapeHtml(prof.roleTag)}</span>
        `;
        btn.addEventListener('click', () => {
          this.activeId = prof.id;
          this.renderTabs();
          this.renderSpotlight();
        });
        this.gridEl.appendChild(btn);
      });
    }

    renderSpotlight() {
      const prof = this.professions.find((item) => item.id === this.activeId);
      if (!prof) return;
      this.spotlightEl.innerHTML = `
        <div>
          <div class="spotlight-head">
            <span class="spotlight-emoji" aria-hidden="true">${prof.emoji}</span>
            <div>
              <h3 class="spotlight-title">${escapeHtml(prof.title)}</h3>
              <div class="spotlight-tags">${prof.subjects.map((sub) => `<span class="tag-pill">${escapeHtml(sub)}</span>`).join('')}</div>
            </div>
          </div>
          <p class="spotlight-summary">${escapeHtml(prof.summary)}</p>
          <ul class="spotlight-list">${prof.realLifeCases.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
        </div>
        <div class="spotlight-example-card">
          <span class="example-kicker">⚡ Hayotiy misol</span>
          <p class="example-situation">${escapeHtml(prof.miniExample.situation)}</p>
          <p class="example-insight"><strong>Yechim mantiqi:</strong> ${escapeHtml(prof.miniExample.insight)}</p>
        </div>
      `;
    }
  }

  /* ------------------------------------------------------------------------
   * 9. FANLAR KATALOGI (8 TA FAOL FAN + MAXSUS FANLAR)
   * ------------------------------------------------------------------------ */
  class SubjectsModule {
    constructor(getData, profileStore, onActivateSubject) {
      this.getData = getData;
      this.profileStore = profileStore;
      this.onActivateSubject = onActivateSubject;
      this.gridEl = document.getElementById('subjectsGrid');
      this.profileStore.subscribe((snap) => this.renderSubjects(snap));
    }

    renderSubjects(snap) {
      if (!this.gridEl) return;
      const data = this.getData();
      this.gridEl.innerHTML = '';

      const heroSubEl = document.getElementById('heroSubjectCount');
      if (heroSubEl) heroSubEl.textContent = `${data.subjects.length} ta fan`;
      const heroQEl = document.getElementById('heroQuestCount');
      if (heroQEl) heroQEl.textContent = `${getAllQuestsFlat(data).length} ta`;

      data.subjects.forEach((subject) => {
        const subQuests = data.questsBySubject[subject.questsKey] || [];
        const solvedInSub = subQuests.filter((q) => Boolean(snap.state.solvedQuests[q.id])).length;
        const pct = subQuests.length ? Math.round((solvedInSub / subQuests.length) * 100) : 0;

        const card = document.createElement('article');
        card.className = 'subject-card is-active';
        card.style.borderTop = `4px solid ${subject.accentColor || '#10b981'}`;
        card.innerHTML = `
          <div class="subject-top">
            <span class="subject-icon" aria-hidden="true">${subject.icon}</span>
            <span class="status-badge status-active">${solvedInSub} / ${subQuests.length} yechilgan</span>
          </div>
          <h3 class="subject-name">${escapeHtml(subject.name)}</h3>
          <p class="subject-desc">${escapeHtml(subject.description)}</p>
          <ul class="subject-topics">${(subject.topics || []).map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
          <div style="margin-bottom: 14px;">
            <div class="progress-track" style="height: 7px;">
              <div class="progress-fill" style="width: ${pct}%; background: ${escapeHtml(subject.accentColor || 'var(--primary)')};"></div>
            </div>
          </div>
          <button type="button" class="btn btn-primary">
            ${solvedInSub > 0 && solvedInSub < subQuests.length ? 'Davom ettirish →' : subQuests.length && solvedInSub === subQuests.length ? 'Takrorlash →' : 'Kvestni boshlash →'}
          </button>
        `;
        card.querySelector('button').addEventListener('click', () => {
          this.onActivateSubject(subject.questsKey);
        });
        this.gridEl.appendChild(card);
      });
    }
  }

  /* ------------------------------------------------------------------------
   * 10. INTERAKTIV «HAYOTIY KVEST» (48+ SAVOL, QIDIRUV, FILTR, KLAVIATURA)
   * ------------------------------------------------------------------------ */
  class QuestEngine {
    constructor(getData, profileStore, confetti) {
      this.getData = getData;
      this.profileStore = profileStore;
      this.confetti = confetti;
      this.pointsCorrect = 20;
      this.pointsLearned = 5;

      this.filterSubject = 'all';
      this.filterEnv = 'all';
      this.searchQuery = '';
      this.currentIndex = 0;
      this.practiceOverrides = new Map();
      this.tutorState = new Map();
      this.tutorVisibleSteps = 1;
      this.showingSummary = false;

      this.cacheElements();
      this.bindEvents();
      this.bindKeyboard();
      this.renderFilters();
      this.renderCurrentQuest();

      this.profileStore.subscribe(() => {
        this.updateStatsAndProgress();
        this.renderFilters();
      });
    }

    get allQuests() {
      return getAllQuestsFlat(this.getData());
    }

    refreshData() {
      this.renderFilters();
      this.renderCurrentQuest();
    }

    cacheElements() {
      this.el = {
        searchInput: document.getElementById('questSearchInput'),
        searchClear: document.getElementById('questSearchClear'),
        filterCount: document.getElementById('questFilterCount'),
        subjectFilters: document.getElementById('questSubjectFilters'),
        envFilters: document.getElementById('questEnvFilters'),
        clearAllFiltersBtn: document.getElementById('clearAllFiltersBtn'),
        emptyState: document.getElementById('questEmptyState'),
        stepCounter: document.getElementById('questStepCounter'),
        subjectTag: document.getElementById('questSubjectTag'),
        progressBarWrap: document.getElementById('questProgressBarWrap'),
        progressFill: document.getElementById('questProgressFill'),
        streak: document.getElementById('questStreak'),
        questScore: document.getElementById('questScore'),
        resetBtn: document.getElementById('resetQuestBtn'),
        stations: document.getElementById('questStations'),
        questBody: document.getElementById('questBody'),
        stationEmoji: document.getElementById('stationEmoji'),
        stationPlace: document.getElementById('stationPlace'),
        stationSolvedPill: document.getElementById('stationSolvedPill'),
        stationTitle: document.getElementById('stationTitle'),
        customMedia: document.getElementById('questCustomMedia'),
        customImage: document.getElementById('questCustomImage'),
        scenario: document.getElementById('questScenario'),
        question: document.getElementById('questQuestion'),
        optionsGrid: document.getElementById('optionsGrid'),
        questControls: document.getElementById('questControls'),
        teachMeBtn: document.getElementById('teachMeBtn'),
        successPanel: document.getElementById('successPanel'),
        earnedPointsText: document.getElementById('earnedPointsText'),
        successTitle: document.getElementById('successTitle'),
        successMessage: document.getElementById('successMessage'),
        funFactText: document.getElementById('funFactText'),
        nextFromSuccessBtn: document.getElementById('nextFromSuccessBtn'),
        tutorPanel: document.getElementById('tutorPanel'),
        tutorBadge: document.getElementById('tutorBadge'),
        tutorTitle: document.getElementById('tutorTitle'),
        tutorSubnote: document.getElementById('tutorSubnote'),
        tutorStepsList: document.getElementById('tutorStepsList'),
        revealNextStepBtn: document.getElementById('revealNextStepBtn'),
        revealAllStepsBtn: document.getElementById('revealAllStepsBtn'),
        nextFromTutorBtn: document.getElementById('nextFromTutorBtn'),
        questSummary: document.getElementById('questSummary'),
        summaryRankBadge: document.getElementById('summaryRankBadge'),
        summaryDesc: document.getElementById('summaryDesc'),
        summaryTotalScore: document.getElementById('summaryTotalScore'),
        summaryCorrectCount: document.getElementById('summaryCorrectCount'),
        summaryLearnedCount: document.getElementById('summaryLearnedCount'),
        restartQuestBtn: document.getElementById('restartQuestBtn'),
        copyResultBtn: document.getElementById('copyResultBtn'),
        copyToast: document.getElementById('copyToast')
      };
    }

    bindEvents() {
      this.el.searchInput?.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.trim().toLowerCase();
        if (this.searchQuery) this.el.searchClear?.removeAttribute('hidden');
        else this.el.searchClear?.setAttribute('hidden', '');
        this.currentIndex = 0;
        this.showingSummary = false;
        this.renderFilters();
        this.renderCurrentQuest();
      });

      this.el.searchClear?.addEventListener('click', () => {
        this.el.searchInput.value = '';
        this.searchQuery = '';
        this.el.searchClear.setAttribute('hidden', '');
        this.currentIndex = 0;
        this.showingSummary = false;
        this.renderFilters();
        this.renderCurrentQuest();
        this.el.searchInput.focus();
      });

      this.el.clearAllFiltersBtn?.addEventListener('click', () => this.clearAllFilters());
      this.el.teachMeBtn?.addEventListener('click', () => this.activateTutorMode(false));
      this.el.revealNextStepBtn?.addEventListener('click', () => this.revealNextStep());
      this.el.revealAllStepsBtn?.addEventListener('click', () => this.revealAllSteps());
      this.el.nextFromSuccessBtn?.addEventListener('click', () => this.goToNextOrSummary());
      this.el.nextFromTutorBtn?.addEventListener('click', () => this.goToNextOrSummary());
      this.el.resetBtn?.addEventListener('click', () => this.restartFilteredSet());
      this.el.restartQuestBtn?.addEventListener('click', () => this.restartFilteredSet());
      this.el.copyResultBtn?.addEventListener('click', () => this.copySummaryToClipboard());
    }

    bindKeyboard() {
      document.addEventListener('keydown', (event) => {
        const tag = (event.target?.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        const anyModal = ['profileModal', 'authModal', 'npcDialogModal', 'adminModal'].some((id) => {
          const el = document.getElementById(id);
          return el && !el.hasAttribute('hidden');
        });
        if (anyModal) return;

        const quest = this.currentQuest;
        if (!quest || this.showingSummary || !this.filteredQuests.length) return;

        if (['1', '2', '3', '4'].includes(event.key)) {
          const idx = Number(event.key) - 1;
          const outcome = this.getEffectiveOutcome(quest.id);
          const pending = this.tutorState.get(quest.id);
          if (!outcome && !pending && idx >= 0 && idx < quest.options.length) {
            event.preventDefault();
            this.handleAnswerSelect(idx);
          }
        } else if (event.key === 'Enter' && tag !== 'button' && tag !== 'a') {
          if (!this.el.successPanel.hasAttribute('hidden')) {
            event.preventDefault();
            this.goToNextOrSummary();
          } else if (!this.el.tutorPanel.hasAttribute('hidden')) {
            event.preventDefault();
            if (this.tutorVisibleSteps < quest.steps.length) this.revealNextStep();
            else this.goToNextOrSummary();
          }
        }
      });
    }

    get filteredQuests() {
      return this.allQuests.filter((q) => {
        if (this.filterSubject !== 'all' && q.subject !== this.filterSubject) return false;
        if (this.filterEnv !== 'all' && q.env !== this.filterEnv) return false;
        if (this.searchQuery) {
          const haystack = `${q.title} ${q.place} ${q.scenario} ${q.question} ${q.funFact} ${q.envLabel}`.toLowerCase();
          if (!haystack.includes(this.searchQuery)) return false;
        }
        return true;
      });
    }

    get currentQuest() {
      return this.filteredQuests[this.currentIndex] || null;
    }

    getEffectiveOutcome(questId) {
      if (this.practiceOverrides.has(questId)) return this.practiceOverrides.get(questId);
      return this.profileStore.state.solvedQuests[questId] || null;
    }

    selectSubject(subjectKey) {
      this.filterSubject = subjectKey;
      this.filterEnv = 'all';
      this.currentIndex = 0;
      this.showingSummary = false;
      this.renderFilters();
      this.renderCurrentQuest();
      document.getElementById('quest-section')?.scrollIntoView({ behavior: 'smooth' });
    }

    clearAllFilters() {
      this.filterSubject = 'all';
      this.filterEnv = 'all';
      this.searchQuery = '';
      if (this.el.searchInput) this.el.searchInput.value = '';
      this.el.searchClear?.setAttribute('hidden', '');
      this.currentIndex = 0;
      this.showingSummary = false;
      this.renderFilters();
      this.renderCurrentQuest();
    }

    renderFilters() {
      const data = this.getData();
      const allQ = this.allQuests;
      const solvedMap = this.profileStore.state.solvedQuests;

      if (this.el.subjectFilters) {
        const subjectItems = [
          { id: 'all', label: 'Barchasi', icon: '📚' },
          ...data.subjects.map((s) => ({ id: s.questsKey, label: s.name, icon: s.icon }))
        ];
        this.el.subjectFilters.innerHTML = subjectItems
          .map((item) => {
            const count = allQ.filter(
              (q) => (item.id === 'all' || q.subject === item.id) && (this.filterEnv === 'all' || q.env === this.filterEnv)
            ).length;
            const active = this.filterSubject === item.id ? ' active' : '';
            return `
              <button type="button" class="filter-chip${active}" data-sub-filter="${escapeHtml(item.id)}">
                <span>${item.icon} ${escapeHtml(item.label)}</span>
                <span class="chip-count">${count}</span>
              </button>
            `;
          })
          .join('');
        this.el.subjectFilters.querySelectorAll('[data-sub-filter]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.filterSubject = btn.dataset.subFilter;
            this.currentIndex = 0;
            this.showingSummary = false;
            this.renderFilters();
            this.renderCurrentQuest();
          });
        });
      }

      if (this.el.envFilters) {
        const envItems = [
          { id: 'all', label: 'Barchasi', icon: '🗺️' },
          ...data.environments
        ];
        this.el.envFilters.innerHTML = envItems
          .map((env) => {
            const count = allQ.filter(
              (q) => (this.filterSubject === 'all' || q.subject === this.filterSubject) && (env.id === 'all' || q.env === env.id)
            ).length;
            const active = this.filterEnv === env.id ? ' active' : '';
            return `
              <button type="button" class="filter-chip env-chip${active}" data-env-filter="${escapeHtml(env.id)}">
                <span>${env.icon} ${escapeHtml(env.label)}</span>
                <span class="chip-count">${count}</span>
              </button>
            `;
          })
          .join('');
        this.el.envFilters.querySelectorAll('[data-env-filter]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.filterEnv = btn.dataset.envFilter;
            this.currentIndex = 0;
            this.showingSummary = false;
            this.renderFilters();
            this.renderCurrentQuest();
          });
        });
      }

      if (this.el.filterCount) {
        const list = this.filteredQuests;
        const done = list.filter((q) => Boolean(solvedMap[q.id])).length;
        this.el.filterCount.textContent = `${list.length} / ${allQ.length} ta (${done} yechilgan)`;
      }
    }

    renderStations() {
      if (!this.el.stations) return;
      const list = this.filteredQuests;
      this.el.stations.innerHTML = '';
      // Juda ko‘p savol bo‘lsa joriy oyna atrofidagilarini ko‘rsatamiz
      const maxDots = 16;
      let start = 0;
      let end = list.length;
      if (list.length > maxDots) {
        start = Math.max(0, Math.min(this.currentIndex - 6, list.length - maxDots));
        end = start + maxDots;
      }

      for (let idx = start; idx < end; idx += 1) {
        const q = list[idx];
        const outcome = this.getEffectiveOutcome(q.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'station-dot';
        if (idx === this.currentIndex && !this.showingSummary) btn.classList.add('current');
        if (outcome?.status === 'correct') btn.classList.add('solved-correct');
        if (outcome?.status === 'learned') btn.classList.add('solved-learned');
        const mark = outcome?.status === 'correct' ? '✓' : outcome?.status === 'learned' ? '💡' : `${idx + 1}`;
        btn.innerHTML = `<span>${mark}</span><span>${escapeHtml(q.shortLabel || '')}</span>`;
        btn.title = `${q.title} (${q.envLabel})`;
        btn.addEventListener('click', () => {
          this.currentIndex = idx;
          this.showingSummary = false;
          this.renderCurrentQuest();
        });
        this.el.stations.appendChild(btn);
      }
    }

    updateStatsAndProgress() {
      const list = this.filteredQuests;
      const total = list.length;
      const completed = list.filter((q) => Boolean(this.getEffectiveOutcome(q.id))).length;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

      if (this.el.stepCounter) {
        this.el.stepCounter.textContent = total > 0 ? `${Math.min(this.currentIndex + 1, total)} / ${total}-vaziyat` : '0 / 0';
      }
      const quest = this.currentQuest;
      if (this.el.subjectTag && quest) {
        const sub = this.getData().subjects.find((s) => s.questsKey === quest.subject);
        this.el.subjectTag.textContent = `${sub?.icon || '📘'} ${sub?.name || ''} · ${quest.envLabel}`;
      }
      if (this.el.progressFill) this.el.progressFill.style.width = `${percent}%`;
      this.el.progressBarWrap?.setAttribute('aria-valuenow', String(percent));
      if (this.el.streak) this.el.streak.textContent = String(this.profileStore.state.currentCorrectStreak);
      if (this.el.questScore) this.el.questScore.textContent = String(this.profileStore.state.totalXp);
    }

    renderCurrentQuest() {
      const list = this.filteredQuests;
      if (!list.length) {
        this.el.questBody?.setAttribute('hidden', '');
        this.el.questSummary?.setAttribute('hidden', '');
        this.el.emptyState?.removeAttribute('hidden');
        this.el.stations.innerHTML = '';
        this.updateStatsAndProgress();
        return;
      }
      this.el.emptyState?.setAttribute('hidden', '');
      if (this.showingSummary) {
        this.showSummary();
        return;
      }
      if (this.currentIndex >= list.length) this.currentIndex = 0;

      const quest = list[this.currentIndex];
      this.el.questBody?.removeAttribute('hidden');
      this.el.questSummary?.setAttribute('hidden', '');

      this.updateStatsAndProgress();
      this.renderStations();

      this.el.stationEmoji.textContent = quest.emoji || '💡';
      this.el.stationPlace.textContent = quest.place;
      this.el.stationTitle.textContent = quest.title;
      this.el.scenario.textContent = quest.scenario;
      this.el.question.textContent = quest.question;

      if (quest.image && this.el.customMedia && this.el.customImage) {
        this.el.customImage.src = quest.image;
        this.el.customMedia.removeAttribute('hidden');
      } else {
        this.el.customMedia?.setAttribute('hidden', '');
      }

      const savedOutcome = this.getEffectiveOutcome(quest.id);
      const pendingTutor = this.tutorState.get(quest.id);

      if (savedOutcome) {
        this.el.stationSolvedPill?.removeAttribute('hidden');
        this.el.stationSolvedPill.textContent = savedOutcome.status === 'correct' ? '✓ Topilgan' : '💡 O‘rganilgan';
      } else {
        this.el.stationSolvedPill?.setAttribute('hidden', '');
      }

      this.el.successPanel.setAttribute('hidden', '');
      this.el.tutorPanel.setAttribute('hidden', '');
      this.el.questControls.removeAttribute('hidden');
      this.el.teachMeBtn.disabled = false;

      const letters = ['A', 'B', 'C', 'D'];
      this.el.optionsGrid.innerHTML = '';
      quest.options.forEach((optionText, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn';
        if (savedOutcome) {
          btn.disabled = true;
          if (index === quest.correctIndex) btn.classList.add('is-correct');
          else if (index === savedOutcome.selectedIndex) btn.classList.add('is-wrong');
        } else if (pendingTutor) {
          btn.disabled = true;
          if (index === pendingTutor.selectedIndex) btn.classList.add('is-wrong');
        }
        btn.innerHTML = `
          <span class="option-letter">${letters[index] || index + 1}</span>
          <span>${escapeHtml(optionText)}</span>
          <span class="option-kbd" aria-hidden="true"><kbd>${index + 1}</kbd></span>
        `;
        btn.addEventListener('click', () => this.handleAnswerSelect(index));
        this.el.optionsGrid.appendChild(btn);
      });

      if (savedOutcome) {
        this.el.teachMeBtn.disabled = true;
        if (savedOutcome.status === 'correct') this.showSuccessPanel(quest, savedOutcome.points, true);
        else {
          this.tutorVisibleSteps = quest.steps.length;
          this.renderTutorPanel(quest, savedOutcome.selectedIndex !== null, true);
        }
      } else if (pendingTutor) {
        this.el.teachMeBtn.disabled = true;
        this.tutorVisibleSteps = pendingTutor.visibleSteps;
        this.renderTutorPanel(quest, pendingTutor.fromWrongAnswer, false);
      }
    }

    handleAnswerSelect(selectedIndex) {
      const quest = this.currentQuest;
      if (!quest || this.getEffectiveOutcome(quest.id)) return;
      const isCorrect = selectedIndex === quest.correctIndex;
      this.el.optionsGrid.querySelectorAll('.option-btn').forEach((btn, idx) => {
        btn.disabled = true;
        if (isCorrect && idx === quest.correctIndex) btn.classList.add('is-correct');
        if (!isCorrect && idx === selectedIndex) btn.classList.add('is-wrong');
      });
      this.el.teachMeBtn.disabled = true;

      if (isCorrect) {
        const res = this.profileStore.recordQuestOutcome(quest, 'correct', selectedIndex, this.pointsCorrect);
        this.practiceOverrides.delete(quest.id);
        this.confetti?.burst('normal');
        this.updateStatsAndProgress();
        this.renderStations();
        this.showSuccessPanel(quest, res.awarded, res.alreadySolved);
      } else {
        this.profileStore.recordWrongAttempt();
        this.activateTutorMode(true, selectedIndex);
      }
    }

    showSuccessPanel(quest, awardedXp, alreadySolved) {
      this.el.tutorPanel.setAttribute('hidden', '');
      this.el.earnedPointsText.textContent = alreadySolved ? 'Takroriy to‘g‘ri!' : `+${awardedXp || this.pointsCorrect} XP`;
      const streak = this.profileStore.state.currentCorrectStreak;
      this.el.successTitle.textContent = streak >= 3 ? `Zo‘r ketma-ketlik (${streak} ta)!` : 'To‘g‘ri topdingiz!';
      this.el.successMessage.textContent = quest.successMessage;
      this.el.funFactText.textContent = quest.funFact;
      this.updateNextButtonLabel(this.el.nextFromSuccessBtn);
      this.el.successPanel.removeAttribute('hidden');
    }

    activateTutorMode(fromWrongAnswer, selectedIndex = null) {
      const quest = this.currentQuest;
      if (!quest || this.getEffectiveOutcome(quest.id)) return;
      this.el.optionsGrid.querySelectorAll('.option-btn').forEach((btn) => (btn.disabled = true));
      this.el.teachMeBtn.disabled = true;
      this.tutorVisibleSteps = 1;
      this.tutorState.set(quest.id, { fromWrongAnswer, selectedIndex, visibleSteps: 1 });
      this.renderTutorPanel(quest, fromWrongAnswer, false);
    }

    renderTutorPanel(quest, fromWrongAnswer, alreadyCompleted) {
      this.el.successPanel.setAttribute('hidden', '');
      this.el.tutorBadge.textContent = fromWrongAnswer ? '💡 Xavotir olmang — keling, birga o‘rganamiz' : '🎓 Bilmasangiz — o‘rgatamiz';
      this.el.tutorTitle.textContent = 'Formulasiz, oddiy hayotiy mantiq (3 bosqich)';
      this.el.tutorSubnote.textContent = fromWrongAnswer
        ? 'Xato qilish — o‘rganishning eng yaxshi yo‘li. Quyidagi qadamlarni ketma-ket ochib ko‘ring:'
        : 'Murakkab qoidalarsiz, xalqona tilda qadam-baqadam tushuntiramiz:';
      this.renderTutorSteps(quest);
      this.el.tutorPanel.removeAttribute('hidden');
      if (alreadyCompleted) this.finalizeTutorState(quest, true);
    }

    renderTutorSteps(quest) {
      const steps = quest.steps || [];
      this.el.tutorStepsList.innerHTML = steps
        .slice(0, this.tutorVisibleSteps)
        .map((step, idx) => `
          <div class="tutor-step-card${idx === steps.length - 1 ? ' is-final' : ''}">
            <span class="tutor-step-num">${idx + 1}</span>
            <div class="tutor-step-content">
              <h5>${escapeHtml(step.title)}</h5>
              <p>${escapeHtml(step.text)}</p>
            </div>
          </div>
        `)
        .join('');
      const allShown = this.tutorVisibleSteps >= steps.length;
      if (allShown) {
        this.el.revealNextStepBtn.setAttribute('hidden', '');
        this.el.revealAllStepsBtn.setAttribute('hidden', '');
        this.updateNextButtonLabel(this.el.nextFromTutorBtn);
        this.el.nextFromTutorBtn.removeAttribute('hidden');
      } else {
        this.el.revealNextStepBtn.removeAttribute('hidden');
        this.el.revealNextStepBtn.textContent = `${this.tutorVisibleSteps + 1}-bosqichni ochish →`;
        this.el.revealAllStepsBtn.removeAttribute('hidden');
        this.el.nextFromTutorBtn.setAttribute('hidden', '');
      }
    }

    revealNextStep() {
      const quest = this.currentQuest;
      if (!quest) return;
      if (this.tutorVisibleSteps < quest.steps.length) {
        this.tutorVisibleSteps += 1;
        const pending = this.tutorState.get(quest.id);
        if (pending) pending.visibleSteps = this.tutorVisibleSteps;
        this.renderTutorSteps(quest);
      }
      if (this.tutorVisibleSteps >= quest.steps.length) this.finalizeTutorState(quest, false);
    }

    revealAllSteps() {
      const quest = this.currentQuest;
      if (!quest) return;
      this.tutorVisibleSteps = quest.steps.length;
      this.renderTutorSteps(quest);
      this.finalizeTutorState(quest, false);
    }

    finalizeTutorState(quest, skipAward) {
      this.el.optionsGrid.querySelectorAll('.option-btn').forEach((btn, idx) => {
        if (idx === quest.correctIndex) btn.classList.add('is-correct');
      });
      if (!skipAward && !this.getEffectiveOutcome(quest.id)) {
        const pending = this.tutorState.get(quest.id);
        this.profileStore.recordQuestOutcome(quest, 'learned', pending?.selectedIndex ?? null, this.pointsLearned);
        this.practiceOverrides.delete(quest.id);
        this.tutorState.delete(quest.id);
        this.updateStatsAndProgress();
        this.renderStations();
      }
      this.updateNextButtonLabel(this.el.nextFromTutorBtn);
    }

    updateNextButtonLabel(buttonEl) {
      if (!buttonEl) return;
      const allDone = this.filteredQuests.every((q) => Boolean(this.getEffectiveOutcome(q.id)));
      buttonEl.textContent = allDone ? 'Yakuniy natijani ko‘rish 🏆' : 'Keyingi vaziyatga o‘tish →';
    }

    goToNextOrSummary() {
      const list = this.filteredQuests;
      if (list.every((q) => Boolean(this.getEffectiveOutcome(q.id)))) {
        this.showingSummary = true;
        this.showSummary();
        return;
      }
      const nextUn = list.findIndex((q, idx) => idx > this.currentIndex && !this.getEffectiveOutcome(q.id));
      this.currentIndex = nextUn !== -1 ? nextUn : Math.max(0, list.findIndex((q) => !this.getEffectiveOutcome(q.id)));
      this.renderCurrentQuest();
    }

    showSummary() {
      this.showingSummary = true;
      this.el.questBody?.setAttribute('hidden', '');
      this.el.questSummary?.removeAttribute('hidden');
      this.el.copyToast?.setAttribute('hidden', '');
      this.renderStations();
      this.updateStatsAndProgress();

      const list = this.filteredQuests;
      let correctCount = 0;
      let learnedCount = 0;
      list.forEach((q) => {
        const o = this.getEffectiveOutcome(q.id);
        if (o?.status === 'correct') correctCount += 1;
        else if (o?.status === 'learned') learnedCount += 1;
      });
      const level = this.profileStore.getLevelInfo().current;
      this.el.summaryRankBadge.textContent = `${level.icon} ${level.level}-daraja: ${level.name}`;
      this.el.summaryDesc.textContent =
        correctCount === list.length
          ? 'Mukammal natija! Ushbu to‘plamdagi barcha kvestlarni mustaqil yechdingiz!'
          : 'Ajoyib harakat! Har bir vaziyat ortidagi hayotiy mantiqni o‘rganib chiqdingiz.';
      this.el.summaryTotalScore.textContent = `${this.profileStore.state.totalXp} XP`;
      this.el.summaryCorrectCount.textContent = `${correctCount} / ${list.length}`;
      this.el.summaryLearnedCount.textContent = String(learnedCount);
      this.confetti?.burst('big');
    }

    restartFilteredSet() {
      this.filteredQuests.forEach((q) => {
        this.practiceOverrides.set(q.id, null);
        this.tutorState.delete(q.id);
      });
      this.currentIndex = 0;
      this.showingSummary = false;
      this.renderCurrentQuest();
    }

    copySummaryToClipboard() {
      const snap = this.profileStore.getSnapshot();
      const text = `HayotiyFan platformasida ${snap.state.totalXp} XP to‘pladim (${snap.levelInfo.current.name}, ${snap.solvedCount}/${snap.totalQuests} hayotiy kvest, ${snap.state.unlockedBadges.length} ta nishon)!`;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(() => this.showCopyToast()).catch(() => this.showCopyToast(text));
      } else this.showCopyToast(text);
    }

    showCopyToast(fallbackText = null) {
      if (!this.el.copyToast) return;
      this.el.copyToast.textContent = fallbackText ? `Natija: ${fallbackText}` : '✅ Natija buferga nusxalandi!';
      this.el.copyToast.removeAttribute('hidden');
    }
  }

  /* ------------------------------------------------------------------------
   * 11. SHAXSIY KABINET, AVATAR, 10 TA NISHON VA PNG SERTIFIKAT
   * ------------------------------------------------------------------------ */
  class ProfileModal {
    constructor(getData, profileStore, authModal) {
      this.getData = getData;
      this.profileStore = profileStore;
      this.authModal = authModal;

      this.modal = document.getElementById('profileModal');
      this.closeBtn = document.getElementById('profileCloseBtn');
      this.nameInput = document.getElementById('profileNameInput');
      this.saveNameBtn = document.getElementById('profileNameSaveBtn');
      this.authSwitchBtn = document.getElementById('profileAuthSwitchBtn');
      this.avatarPicker = document.getElementById('profileAvatarPicker');
      this.copyCertBtn = document.getElementById('copyCertificateBtn');
      this.downloadCertBtn = document.getElementById('downloadCertificateBtn');
      this.certCopyMsg = document.getElementById('certCopyMsg');
      this.resetBtn = document.getElementById('resetAllDataBtn');
      this.confirmBox = document.getElementById('resetConfirmBox');
      this.confirmYes = document.getElementById('confirmResetYesBtn');
      this.confirmNo = document.getElementById('confirmResetNoBtn');

      this.bindEvents();
      this.profileStore.subscribe((snap) => this.render(snap));
    }

    bindEvents() {
      ['profileOpenBtn', 'headerStreakBtn', 'bannerOpenProfileBtn', 'mobileProfileBtn', 'openCertFromSummaryBtn'].forEach((id) => {
        document.getElementById(id)?.addEventListener('click', () => this.open());
      });
      this.closeBtn?.addEventListener('click', () => this.close());
      this.modal?.addEventListener('click', (e) => {
        if (e.target === this.modal) this.close();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.modal && !this.modal.hasAttribute('hidden')) this.close();
      });

      const handleSaveName = () => {
        this.profileStore.setName(this.nameInput.value);
        this.saveNameBtn.textContent = '✓ Saqlandi';
        setTimeout(() => { this.saveNameBtn.textContent = 'Saqlash'; }, 1200);
      };
      this.saveNameBtn?.addEventListener('click', handleSaveName);
      this.nameInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); handleSaveName(); }
      });

      this.authSwitchBtn?.addEventListener('click', () => {
        if (this.profileStore.isLoggedIn()) {
          this.profileStore.logout();
        } else {
          this.close();
          this.authModal.open('login');
        }
      });

      this.copyCertBtn?.addEventListener('click', () => this.copyCertificateText());
      this.downloadCertBtn?.addEventListener('click', () => this.downloadCertificatePng());
      this.resetBtn?.addEventListener('click', () => this.confirmBox?.removeAttribute('hidden'));
      this.confirmNo?.addEventListener('click', () => this.confirmBox?.setAttribute('hidden', ''));
      this.confirmYes?.addEventListener('click', () => {
        this.profileStore.resetAll();
        this.confirmBox?.setAttribute('hidden', '');
      });
    }

    open() {
      this.modal?.removeAttribute('hidden');
      this.certCopyMsg?.setAttribute('hidden', '');
      this.confirmBox?.setAttribute('hidden', '');
      this.nameInput.value = this.profileStore.state.name;
      this.closeBtn?.focus();
    }

    close() {
      this.modal?.setAttribute('hidden', '');
    }

    render(snap) {
      const data = this.getData();
      const { state, session, solvedCount, totalQuests, levelInfo } = snap;
      const av = (data.avatars || []).find((a) => a.id === state.avatarId) || data.avatars?.[0];
      const streakText = `${state.dailyStreak?.count || 1} kun`;
      const isLogged = session?.mode === 'user' && Boolean(session.username);

      const setTxt = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
      };

      // Header
      const hAv = document.getElementById('headerAvatar');
      if (hAv) {
        hAv.textContent = av?.emoji || 'M';
        if (av?.color) hAv.style.background = av.color;
      }
      setTxt('headerUserName', state.name);
      setTxt('headerScore', String(state.totalXp));
      setTxt('headerStreak', String(state.dailyStreak?.count || 1));
      const hAuth = document.getElementById('headerAuthBtn');
      if (hAuth) hAuth.textContent = isLogged ? 'Chiqish' : 'Kirish';

      // Progress banner
      setTxt('bannerLevelIcon', levelInfo.current.icon);
      setTxt('bannerUserName', state.name);
      setTxt('bannerLevelName', `${levelInfo.current.level}-daraja · ${levelInfo.current.name}`);
      setTxt('bannerXpText', levelInfo.ratioText);
      setTxt('bannerSolvedCount', `${solvedCount} / ${totalQuests}`);
      setTxt('bannerBadgeCount', `${state.unlockedBadges.length} / ${data.badges.length}`);
      setTxt('bannerStreakCount', streakText);
      const bFill = document.getElementById('bannerXpFill');
      if (bFill) bFill.style.width = `${levelInfo.progressPct}%`;

      // Profile Modal head
      const pAv = document.getElementById('profileAvatarLg');
      if (pAv) {
        pAv.textContent = av?.emoji || 'M';
        if (av?.color) pAv.style.background = av.color;
      }
      setTxt('profileLevelBadge', `${levelInfo.current.icon} ${levelInfo.current.level}-daraja · ${levelInfo.current.name}`);
      setTxt('profileAccountTag', isLogged ? `@${session.username}` : 'Mehmon rejimi');
      if (this.authSwitchBtn) this.authSwitchBtn.textContent = isLogged ? 'Chiqish' : 'Kirish';

      // Compact avatar picker
      if (this.avatarPicker) {
        this.avatarPicker.innerHTML = (data.avatars || [])
          .map((a) => `
            <button type="button" class="avatar-option${a.id === state.avatarId ? ' selected' : ''}" data-prof-av="${a.id}" title="${escapeHtml(a.label)}">
              <span class="av-emoji">${a.emoji}</span>
            </button>
          `)
          .join('');
        this.avatarPicker.querySelectorAll('[data-prof-av]').forEach((btn) => {
          btn.addEventListener('click', () => this.profileStore.setAvatar(btn.dataset.profAv));
        });
      }

      setTxt('profileTotalXp', `${state.totalXp} XP`);
      setTxt('profileStreak', streakText);
      setTxt('profileBestStreak', `${state.bestStreak} ta`);
      setTxt('profileSolvedTotal', `${solvedCount} / ${totalQuests}`);
      setTxt('profileNextLevelLabel', levelInfo.next ? `${levelInfo.next.level}-darajagacha (${levelInfo.next.name})` : 'Siz eng yuqori darajadasiz!');
      setTxt('profileXpRatio', levelInfo.ratioText);
      const pFill = document.getElementById('profileXpFill');
      if (pFill) pFill.style.width = `${levelInfo.progressPct}%`;

      // Subject progress bars (8+ subjects)
      const subProgWrap = document.getElementById('profileSubjectProgress');
      if (subProgWrap) {
        subProgWrap.innerHTML = data.subjects
          .map((sub) => {
            const list = data.questsBySubject[sub.questsKey] || [];
            const done = list.filter((q) => Boolean(state.solvedQuests[q.id])).length;
            const pct = list.length ? Math.round((done / list.length) * 100) : 0;
            return `
              <div class="sub-prog-card">
                <div class="sub-prog-top">
                  <span>${sub.icon} ${escapeHtml(sub.name)}</span>
                  <strong>${done} / ${list.length}</strong>
                </div>
                <div class="progress-track" style="height: 8px;">
                  <div class="progress-fill" style="width: ${pct}%; background: ${escapeHtml(sub.accentColor || '#10b981')};"></div>
                </div>
              </div>
            `;
          })
          .join('');
      }

      // Badges (10 ta)
      setTxt('profileBadgesCount', `${state.unlockedBadges.length} / ${data.badges.length}`);
      const badgesWrap = document.getElementById('profileBadgesGrid');
      if (badgesWrap) {
        badgesWrap.innerHTML = data.badges
          .map((b) => `
            <div class="badge-card${state.unlockedBadges.includes(b.id) ? ' unlocked' : ''}">
              <span class="badge-emoji" aria-hidden="true">${b.icon}</span>
              <strong>${escapeHtml(b.title)}</strong>
              <small>${escapeHtml(b.desc)}</small>
            </div>
          `)
          .join('');
      }

      // Certificate
      setTxt('certId', `ID: ${state.certCode || 'HF-2026'}`);
      setTxt('certName', `${av?.emoji || ''} ${state.name}`.trim());
      setTxt('certLevel', `${levelInfo.current.icon} ${levelInfo.current.level}-daraja · ${levelInfo.current.name}`);
      setTxt('certXp', `${state.totalXp} XP`);
      setTxt('certSolved', `${solvedCount} / ${totalQuests}`);
      setTxt('certBadges', `${state.unlockedBadges.length} / ${data.badges.length}`);
      setTxt('certStreak', streakText);
      setTxt('certDate', getLocalDateKey());
    }

    copyCertificateText() {
      const data = this.getData();
      const { state, solvedCount, totalQuests, levelInfo } = this.profileStore.getSnapshot();
      const text = [
        `🏅 HayotiyFan — Amaliy Mantiq Sertifikati (${state.certCode})`,
        `👤 Ism: ${state.name}`,
        `🎖️ Daraja: ${levelInfo.current.level}-daraja · ${levelInfo.current.name}`,
        `⭐ Jami XP: ${state.totalXp} XP`,
        `✅ Yechilgan kvestlar: ${solvedCount} / ${totalQuests}`,
        `🏆 Nishonlar: ${state.unlockedBadges.length} / ${data.badges.length}`,
        `🔥 Kunlik seriya: ${state.dailyStreak?.count || 1} kun`
      ].join('\n');
      const showDone = () => this.certCopyMsg?.removeAttribute('hidden');
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(showDone).catch(showDone);
      else showDone();
    }

    downloadCertificatePng() {
      const data = this.getData();
      const { state, solvedCount, totalQuests, levelInfo } = this.profileStore.getSnapshot();
      const av = (data.avatars || []).find((a) => a.id === state.avatarId);

      const canvas = document.createElement('canvas');
      canvas.width = 960;
      canvas.height = 540;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const grad = ctx.createLinearGradient(0, 0, 960, 540);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.55, '#1e293b');
      grad.addColorStop(1, '#064e3b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 960, 540);

      ctx.strokeStyle = 'rgba(52, 211, 153, 0.75)';
      ctx.lineWidth = 4;
      ctx.strokeRect(26, 26, 908, 488);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('HayotiyFan', 64, 84);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`ID: ${state.certCode}`, 896, 84);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('AMALIY MANTIQ SERTIFIKATI', 480, 152);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 52px sans-serif';
      ctx.fillText(`${av?.emoji || ''} ${state.name}`.trim(), 480, 228);

      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(`${levelInfo.current.level}-daraja · ${levelInfo.current.name}`, 480, 278);

      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(100, 322, 760, 108);

      const metrics = [
        { label: 'Jami XP', val: `${state.totalXp} XP` },
        { label: 'Vaziyatlar', val: `${solvedCount} / ${totalQuests}` },
        { label: 'Nishonlar', val: `${state.unlockedBadges.length} / ${data.badges.length}` },
        { label: 'Kunlik seriya', val: `${state.dailyStreak?.count || 1} kun` }
      ];
      metrics.forEach((m, i) => {
        const cx = 195 + i * 190;
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText(m.val, cx, 372);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '18px sans-serif';
        ctx.fillText(m.label, cx, 406);
      });

      ctx.fillStyle = '#94a3b8';
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(getLocalDateKey(), 64, 486);
      ctx.textAlign = 'right';
      ctx.fillText('hayotiyfan.uz', 896, 486);

      const link = document.createElement('a');
      link.download = `HayotiyFan-sertifikat-${state.certCode}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  }

  /* ------------------------------------------------------------------------
   * 12. ILOVANI ISHGA TUSHIRISH VA MODULLARNI BOG‘LASH
   * ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    if (typeof APP_DATA === 'undefined') {
      console.error('Xatolik: data.js yuklanmadi yoki APP_DATA topilmadi.');
      return;
    }

    const customStore = new CustomContentStore(APP_DATA);
    const getData = () => window.LiveData || customStore.buildLiveData();
    customStore.buildLiveData();

    const confetti = new ConfettiFX(document.getElementById('confettiCanvas'));
    const toast = new ToastFX();
    const profileStore = new ProfileStore(getData, confetti, toast);

    new ThemeManager(document.getElementById('themeToggle'));
    new NavigationModule();
    new ProfessionsModule(getData().professions);

    const authModal = new AuthModal(getData, profileStore);
    const questEngine = new QuestEngine(getData, profileStore, confetti);
    const subjectsModule = new SubjectsModule(getData, profileStore, (key) => questEngine.selectSubject(key));
    const profileModal = new ProfileModal(getData, profileStore, authModal);

    // 2.5D «Hayotiy Shaharcha» (game.js)
    const townGame = window.HayotiyGame
      ? new window.HayotiyGame({ getData, profileStore, confetti, toast })
      : null;

    // 4 ta Jonli Canvas Laboratoriya (lab.js)
    if (window.HayotiyLab) {
      new window.HayotiyLab(profileStore);
    }

    // Maxfiy Admin Panel (admin.js)
    if (window.HayotiyAdmin) {
      new window.HayotiyAdmin({
        getData,
        customStore,
        getUsers: () => profileStore.getUsers(),
        sha256,
        onContentChanged: () => {
          customStore.buildLiveData();
          profileStore.evaluateBadges();
          profileStore.emit();
          subjectsModule.renderSubjects(profileStore.getSnapshot());
          questEngine.refreshData();
          profileModal.render(profileStore.getSnapshot());
          townGame?.refreshData();
        }
      });
    }
  });
})();
