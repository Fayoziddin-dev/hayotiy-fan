/**
 * ==========================================================================
 * HAYOTIY FAN — MAXFIY ADMIN PANEL (admin.js)
 * ==========================================================================
 * Klaviatura `Ctrl + Shift + A` yoki Footer’dagi yashirin tugma orqali ochiladi.
 * SHA-256 parol bilan himoyalangan.
 *
 * Imkoniyatlari:
 *   1. Statistika dashboard (fanlar, kvestlar, foydalanuvchilar)
 *   2. Kod yozmasdan yangi fan / yo‘nalish qo‘shish
 *   3. Kod yozmasdan yangi kvest / savol qo‘shish (+ Base64 rasm yuklash)
 *   4. NPC rasmlarini kompyuterdan yuklash (Base64)
 *   5. JSON eksport / import
 *   6. Admin parolini o‘zgartirish (SHA-256)
 */

(() => {
  'use strict';

  const AUTH_STORAGE_KEY = 'hayotiyfan_admin_auth_v1';
  const DEFAULT_LOGIN = 'admin';
  // SHA-256 hash of default admin password
  const DEFAULT_PASS_HASH = 'fbe22be1d19d1c7c8ccd60a894929c8981f60442895e8b950d741438c92d6308';

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function slugify(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 20) || `custom_${Date.now()}`;
  }

  function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      if (!file) {
        resolve('');
        return;
      }
      if (file.size > 1.8 * 1024 * 1024) {
        reject(new Error('Rasm hajmi 1.8 MB dan kichik bo‘lishi kerak!'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Rasmni o‘qib bo‘lmadi.'));
      reader.readAsDataURL(file);
    });
  }

  class AdminPanelModule {
    constructor(opts) {
      this.getData = opts.getData;
      this.customStore = opts.customStore;
      this.getUsers = opts.getUsers;
      this.sha256 = opts.sha256;
      this.onContentChanged = opts.onContentChanged;

      this.authenticated = false;
      this.activeTab = 'stats';
      this.pendingQuestImage = '';

      this.ensureDefaultAuth();
      this.cacheElements();
      this.bindGlobalShortcuts();
      this.bindEvents();
    }

    ensureDefaultAuth() {
      try {
        const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
        if (!raw) {
          window.localStorage.setItem(
            AUTH_STORAGE_KEY,
            JSON.stringify({ login: DEFAULT_LOGIN, passHash: DEFAULT_PASS_HASH })
          );
        }
      } catch {
        // Ignore storage errors
      }
    }

    getAuth() {
      try {
        const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
        if (raw) return JSON.parse(raw);
      } catch {
        // Ignore
      }
      return { login: DEFAULT_LOGIN, passHash: DEFAULT_PASS_HASH };
    }

    saveAuth(auth) {
      try {
        window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
      } catch {
        // Ignore
      }
    }

    cacheElements() {
      this.el = {
        modal: document.getElementById('adminModal'),
        card: document.querySelector('#adminModal .modal-card'),
        closeBtn: document.getElementById('adminCloseBtn'),
        footerBtn: document.getElementById('footerAdminTrigger'),

        loginView: document.getElementById('adminLoginView'),
        loginForm: document.getElementById('adminLoginForm'),
        loginUser: document.getElementById('adminLoginUser'),
        loginPass: document.getElementById('adminLoginPass'),
        loginAlert: document.getElementById('adminLoginAlert'),

        dashView: document.getElementById('adminDashboardView'),
        logoutBtn: document.getElementById('adminLogoutBtn'),
        tabs: document.querySelectorAll('[data-admin-tab]'),
        panels: {
          stats: document.getElementById('adminPanelStats'),
          subjects: document.getElementById('adminPanelSubjects'),
          quests: document.getElementById('adminPanelQuests'),
          npcs: document.getElementById('adminPanelNpcs'),
          json: document.getElementById('adminPanelJson'),
          security: document.getElementById('adminPanelSecurity')
        },
        feedback: document.getElementById('adminFeedback'),

        // Stats
        statsGrid: document.getElementById('adminStatsGrid'),
        subjectBars: document.getElementById('adminSubjectBars'),
        usersList: document.getElementById('adminUsersList'),

        // Subjects
        addSubForm: document.getElementById('adminAddSubjectForm'),
        customSubsList: document.getElementById('adminCustomSubjectsList'),

        // Quests
        addQForm: document.getElementById('adminAddQuestForm'),
        qSubject: document.getElementById('newQSubject'),
        qEnv: document.getElementById('newQEnv'),
        qImgInput: document.getElementById('newQImageInput'),
        qImgClear: document.getElementById('newQImageClearBtn'),
        qImgPreview: document.getElementById('newQImagePreview'),
        customQuestsList: document.getElementById('adminCustomQuestsList'),

        // NPCs
        npcGrid: document.getElementById('adminNpcGrid'),

        // JSON
        exportBtn: document.getElementById('adminExportJsonBtn'),
        importFile: document.getElementById('adminImportFileInput'),
        jsonArea: document.getElementById('adminJsonTextarea'),
        applyJsonBtn: document.getElementById('adminApplyJsonBtn'),
        clearCustomBtn: document.getElementById('adminClearCustomBtn'),

        // Security
        changePassForm: document.getElementById('adminChangePassForm')
      };
    }

    bindGlobalShortcuts() {
      document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.shiftKey && (e.code === 'KeyA' || e.key.toLowerCase() === 'a')) {
          e.preventDefault();
          this.open();
        }
        if (e.key === 'Escape' && this.el.modal && !this.el.modal.hasAttribute('hidden')) {
          this.close();
        }
      });

      this.el.footerBtn?.addEventListener('click', () => this.open());
    }

    bindEvents() {
      this.el.closeBtn?.addEventListener('click', () => this.close());
      this.el.modal?.addEventListener('click', (e) => {
        if (e.target === this.el.modal) this.close();
      });

      // Login
      this.el.loginForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const user = this.el.loginUser.value.trim();
        const pass = this.el.loginPass.value;
        const hash = await this.sha256(pass);
        const auth = this.getAuth();

        if (user === auth.login && hash === auth.passHash) {
          this.authenticated = true;
          this.el.loginAlert?.setAttribute('hidden', '');
          this.el.loginPass.value = '';
          this.showDashboard();
        } else {
          this.showAlert(this.el.loginAlert, 'Login yoki parol noto‘g‘ri!', false);
        }
      });

      this.el.logoutBtn?.addEventListener('click', () => {
        this.authenticated = false;
        this.el.dashView?.setAttribute('hidden', '');
        this.el.loginView?.removeAttribute('hidden');
      });

      // Tabs
      this.el.tabs.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.activeTab = btn.dataset.adminTab;
          this.el.tabs.forEach((b) => b.classList.toggle('active', b === btn));
          Object.entries(this.el.panels).forEach(([key, panel]) => {
            if (!panel) return;
            if (key === this.activeTab) panel.removeAttribute('hidden');
            else panel.setAttribute('hidden', '');
          });
          this.el.feedback?.setAttribute('hidden', '');
          this.renderActiveTab();
          if (this.el.card) this.el.card.scrollTop = 0;
        });
      });

      // Yangi fan qo‘shish
      this.el.addSubForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('newSubName').value.trim();
        const icon = document.getElementById('newSubIcon').value.trim() || '📘';
        const color = document.getElementById('newSubColor').value || '#8b5cf6';
        const topicsRaw = document.getElementById('newSubTopics').value;
        const desc = document.getElementById('newSubDesc').value.trim();

        const key = `${slugify(name)}_${Date.now().toString(36).slice(-3)}`;
        const topics = topicsRaw
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);

        this.customStore.addSubject({
          id: key,
          name,
          icon,
          status: 'active',
          accentColor: color,
          description: desc,
          topics: topics.length ? topics : ['Amaliy hayotiy ko‘nikmalar'],
          questsKey: key,
          isCustom: true
        });

        this.el.addSubForm.reset();
        document.getElementById('newSubIcon').value = '🔭';
        document.getElementById('newSubColor').value = '#8b5cf6';
        this.notifyChanged(`«${name}» fani muvaffaqiyatli qo‘shildi!`);
      });

      // Rasm yuklash (Savol uchun Base64)
      this.el.qImgInput?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          const base64 = await readFileAsBase64(file);
          this.pendingQuestImage = base64;
          this.el.qImgPreview.src = base64;
          this.el.qImgPreview.removeAttribute('hidden');
          this.el.qImgClear.removeAttribute('hidden');
        } catch (err) {
          this.showAlert(this.el.feedback, err.message, false);
          this.el.qImgInput.value = '';
        }
      });

      this.el.qImgClear?.addEventListener('click', () => {
        this.pendingQuestImage = '';
        this.el.qImgInput.value = '';
        this.el.qImgPreview.setAttribute('hidden', '');
        this.el.qImgClear.setAttribute('hidden', '');
      });

      // Yangi kvest qo‘shish
      this.el.addQForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const subject = this.el.qSubject.value;
        const envId = this.el.qEnv.value;
        const env = (this.getData().environments || []).find((x) => x.id === envId);
        const title = document.getElementById('newQTitle').value.trim();
        const shortLabel = document.getElementById('newQShort').value.trim() || title.slice(0, 12);
        const scenario = document.getElementById('newQScenario').value.trim();
        const question = document.getElementById('newQQuestion').value.trim();
        const options = [0, 1, 2, 3].map((i) => document.getElementById(`newQOpt${i}`).value.trim());
        const correctIndex = Number(document.getElementById('newQCorrect').value) || 0;
        const emoji = document.getElementById('newQEmoji').value.trim() || '💡';
        const successMessage = document.getElementById('newQSuccess').value.trim() || 'Barakalla! Aniq va mantiqli javob berdingiz.';
        const funFact = document.getElementById('newQFunFact').value.trim() || 'Bu bilim real hayotda vaqtingiz va pulingizni tejaydi!';
        const steps = [
          { title: '1-bosqich: Vaziyatni ko‘rib chiqamiz', text: document.getElementById('newQStep1').value.trim() },
          { title: '2-bosqich: Asosiy mantiq', text: document.getElementById('newQStep2').value.trim() },
          { title: '3-bosqich: Yakuniy xulosa', text: document.getElementById('newQStep3').value.trim() }
        ];

        this.customStore.addQuest({
          id: `custom-${subject}-${Date.now().toString(36)}`,
          subject,
          env: envId,
          envLabel: env?.label || envId,
          shortLabel,
          emoji,
          npcName: env?.npcName || 'Ustoz',
          npcRole: env?.npcRole || 'Maslahatchi',
          npcEmoji: env?.npcEmoji || '🧑‍🏫',
          place: `${env?.fullName || envId}`,
          title,
          scenario,
          question,
          options,
          correctIndex,
          successMessage,
          funFact,
          steps,
          image: this.pendingQuestImage || '',
          isCustom: true
        });

        this.el.addQForm.reset();
        document.getElementById('newQEmoji').value = '💡';
        this.pendingQuestImage = '';
        this.el.qImgPreview.setAttribute('hidden', '');
        this.el.qImgClear.setAttribute('hidden', '');
        this.notifyChanged(`«${title}» savoli qo‘shildi va darhol faollashdi!`);
      });

      // JSON Eksport
      this.el.exportBtn?.addEventListener('click', () => {
        const payload = this.customStore.exportJson();
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `hayotiyfan-content-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.showAlert(this.el.feedback, 'JSON fayli muvaffaqiyatli yuklab olindi!', true);
      });

      // JSON Import (fayl)
      this.el.importFile?.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || '{}'));
            this.customStore.importJson(parsed);
            this.notifyChanged('JSON kontenti muvaffaqiyatli import qilindi!');
          } catch {
            this.showAlert(this.el.feedback, 'JSON formati noto‘g‘ri!', false);
          }
        };
        reader.readAsText(file);
        this.el.importFile.value = '';
      });

      // JSON Import (textarea)
      this.el.applyJsonBtn?.addEventListener('click', () => {
        try {
          const parsed = JSON.parse(this.el.jsonArea.value || '{}');
          this.customStore.importJson(parsed);
          this.notifyChanged('Matndagi JSON muvaffaqiyatli import qilindi!');
        } catch {
          this.showAlert(this.el.feedback, 'JSON sintaksisida xatolik bor!', false);
        }
      });

      // Maxsus kontentni tozalash
      this.el.clearCustomBtn?.addEventListener('click', () => {
        this.customStore.clearAll();
        this.notifyChanged('Barcha maxsus qo‘shilgan fan, savol va NPC rasmlari tozalandi.');
      });

      // Parolni o‘zgartirish
      this.el.changePassForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const oldPass = document.getElementById('adminOldPass').value;
        const newPass = document.getElementById('adminNewPass').value;
        const newPass2 = document.getElementById('adminNewPass2').value;
        const auth = this.getAuth();
        const oldHash = await this.sha256(oldPass);

        if (oldHash !== auth.passHash) {
          this.showAlert(this.el.feedback, 'Joriy parol noto‘g‘ri!', false);
          return;
        }
        if (newPass.length < 6) {
          this.showAlert(this.el.feedback, 'Yangi parol kamida 6 ta belgi bo‘lsin.', false);
          return;
        }
        if (newPass !== newPass2) {
          this.showAlert(this.el.feedback, 'Yangi parollar bir xil emas!', false);
          return;
        }

        const newHash = await this.sha256(newPass);
        this.saveAuth({ login: auth.login, passHash: newHash });
        this.el.changePassForm.reset();
        this.showAlert(this.el.feedback, 'Admin paroli SHA-256 bilan muvaffaqiyatli yangilandi!', true);
      });
    }

    open() {
      this.el.modal?.removeAttribute('hidden');
      document.body.classList.add('modal-open');
      if (this.el.card) this.el.card.scrollTop = 0;
      if (this.authenticated) {
        this.showDashboard();
      } else {
        this.el.loginView?.removeAttribute('hidden');
        this.el.dashView?.setAttribute('hidden', '');
        this.el.loginAlert?.setAttribute('hidden', '');
        this.el.loginUser?.focus();
      }
    }

    close() {
      this.el.modal?.setAttribute('hidden', '');
      if (!document.querySelector('.modal-backdrop:not([hidden])')) {
        document.body.classList.remove('modal-open');
      }
    }

    showDashboard() {
      this.el.loginView?.setAttribute('hidden', '');
      this.el.dashView?.removeAttribute('hidden');
      this.renderActiveTab();
    }

    showAlert(el, msg, isSuccess) {
      if (!el) return;
      el.textContent = msg;
      el.classList.toggle('success', Boolean(isSuccess));
      el.removeAttribute('hidden');
    }

    notifyChanged(msg) {
      this.onContentChanged?.();
      this.renderActiveTab();
      this.showAlert(this.el.feedback, msg, true);
    }

    renderActiveTab() {
      if (this.activeTab === 'stats') this.renderStats();
      else if (this.activeTab === 'subjects') this.renderSubjectsTab();
      else if (this.activeTab === 'quests') this.renderQuestsTab();
      else if (this.activeTab === 'npcs') this.renderNpcsTab();
      else if (this.activeTab === 'json') this.renderJsonTab();
    }

    renderStats() {
      const data = this.getData();
      const custom = this.customStore.load();
      const users = Object.values(this.getUsers() || {});
      const allQuests = (data.subjects || []).flatMap((s) => data.questsBySubject[s.questsKey] || []);
      const totalXpAll = users.reduce((acc, u) => acc + (u.progress?.totalXp || 0), 0);

      if (this.el.statsGrid) {
        this.el.statsGrid.innerHTML = `
          <div class="pstat-box"><strong>${data.subjects.length}</strong><span>Jami fan (+${custom.subjects.length} maxsus)</span></div>
          <div class="pstat-box"><strong>${allQuests.length}</strong><span>Jami kvest (+${custom.quests.length} maxsus)</span></div>
          <div class="pstat-box"><strong>${users.length}</strong><span>Ro‘yxatdan o‘tganlar</span></div>
          <div class="pstat-box"><strong>${totalXpAll} XP</strong><span>Umumiy to‘plangan XP</span></div>
        `;
      }

      if (this.el.subjectBars) {
        const maxC = Math.max(1, ...data.subjects.map((s) => (data.questsBySubject[s.questsKey] || []).length));
        this.el.subjectBars.innerHTML = data.subjects
          .map((s) => {
            const count = (data.questsBySubject[s.questsKey] || []).length;
            const pct = Math.round((count / maxC) * 100);
            return `
              <div class="admin-bar-item">
                <div class="admin-bar-meta">
                  <span>${s.icon} ${escapeHtml(s.name)}</span>
                  <strong>${count} ta</strong>
                </div>
                <div class="progress-track" style="height:7px;">
                  <div class="progress-fill" style="width:${pct}%; background:${escapeHtml(s.accentColor || '#10b981')};"></div>
                </div>
              </div>
            `;
          })
          .join('');
      }

      if (this.el.usersList) {
        if (!users.length) {
          this.el.usersList.innerHTML = '<p class="auth-subtitle">Hozircha ro‘yxatdan o‘tgan foydalanuvchilar yo‘q.</p>';
        } else {
          const sorted = [...users].sort((a, b) => (b.progress?.totalXp || 0) - (a.progress?.totalXp || 0));
          this.el.usersList.innerHTML = sorted
            .map((u) => {
              const solved = Object.keys(u.progress?.solvedQuests || {}).length;
              return `
                <div class="admin-list-row">
                  <span><strong>${escapeHtml(u.name)}</strong> (@${escapeHtml(u.username)})</span>
                  <span>⭐ ${u.progress?.totalXp || 0} XP · ✅ ${solved}</span>
                </div>
              `;
            })
            .join('');
        }
      }
    }

    renderSubjectsTab() {
      const custom = this.customStore.load();
      if (!this.el.customSubsList) return;
      if (!custom.subjects.length) {
        this.el.customSubsList.innerHTML = '<p class="auth-subtitle">Hozircha maxsus fan qo‘shilmagan. (Bazaviy 8 ta fan faol.)</p>';
        return;
      }
      this.el.customSubsList.innerHTML = custom.subjects
        .map((s) => `
          <div class="admin-list-row">
            <span>${s.icon} <strong>${escapeHtml(s.name)}</strong> — ${escapeHtml(s.description)}</span>
            <button type="button" class="btn-danger-sm" data-del-sub="${escapeHtml(s.id)}">O‘chirish</button>
          </div>
        `)
        .join('');
      this.el.customSubsList.querySelectorAll('[data-del-sub]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.customStore.removeSubject(btn.dataset.delSub);
          this.notifyChanged('Maxsus fan o‘chirildi.');
        });
      });
    }

    renderQuestsTab() {
      const data = this.getData();
      if (this.el.qSubject) {
        this.el.qSubject.innerHTML = data.subjects
          .map((s) => `<option value="${escapeHtml(s.questsKey)}">${s.icon} ${escapeHtml(s.name)}</option>`)
          .join('');
      }
      if (this.el.qEnv) {
        this.el.qEnv.innerHTML = data.environments
          .map((e) => `<option value="${escapeHtml(e.id)}">${e.icon} ${escapeHtml(e.label)} (${escapeHtml(e.npcName)})</option>`)
          .join('');
      }

      const custom = this.customStore.load();
      if (!this.el.customQuestsList) return;
      if (!custom.quests.length) {
        this.el.customQuestsList.innerHTML = '<p class="auth-subtitle">Hozircha maxsus savol qo‘shilmagan. (Bazaviy 48 ta kvest faol.)</p>';
        return;
      }
      this.el.customQuestsList.innerHTML = custom.quests
        .map((q) => `
          <div class="admin-list-row">
            <span>${q.emoji || '💡'} <strong>${escapeHtml(q.title)}</strong> (${escapeHtml(q.subject)} · ${escapeHtml(q.envLabel)})${q.image ? ' 🖼️' : ''}</span>
            <button type="button" class="btn-danger-sm" data-del-q="${escapeHtml(q.id)}">O‘chirish</button>
          </div>
        `)
        .join('');
      this.el.customQuestsList.querySelectorAll('[data-del-q]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.customStore.removeQuest(btn.dataset.delQ);
          this.notifyChanged('Maxsus savol o‘chirildi.');
        });
      });
    }

    renderNpcsTab() {
      const envs = this.getData().environments || [];
      if (!this.el.npcGrid) return;
      this.el.npcGrid.innerHTML = envs
        .map((env) => `
          <div class="admin-npc-card">
            <div class="admin-npc-avatar">
              ${env.npcImage ? `<img src="${escapeHtml(env.npcImage)}" alt="${escapeHtml(env.npcName)}" />` : (env.npcEmoji || '🧑‍💼')}
            </div>
            <strong>${escapeHtml(env.npcName)}</strong>
            <small>${env.icon} ${escapeHtml(env.label)}</small>
            <input type="file" accept="image/*" data-npc-upload="${escapeHtml(env.id)}" />
            ${env.npcImage ? `<button type="button" class="btn-ghost-sm" data-npc-reset="${escapeHtml(env.id)}">Emoji ga qaytarish</button>` : ''}
          </div>
        `)
        .join('');

      this.el.npcGrid.querySelectorAll('[data-npc-upload]').forEach((inp) => {
        inp.addEventListener('change', async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          try {
            const base64 = await readFileAsBase64(file);
            this.customStore.setNpcImage(inp.dataset.npcUpload, base64);
            this.notifyChanged('NPC rasmi yangilandi va 2.5D xaritaga qo‘llandi!');
          } catch (err) {
            this.showAlert(this.el.feedback, err.message, false);
          }
        });
      });

      this.el.npcGrid.querySelectorAll('[data-npc-reset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.customStore.setNpcImage(btn.dataset.npcReset, '');
          this.notifyChanged('NPC emojisi tiklandi.');
        });
      });
    }

    renderJsonTab() {
      if (this.el.jsonArea) {
        this.el.jsonArea.value = JSON.stringify(this.customStore.exportJson(), null, 2);
      }
    }
  }

  window.HayotiyAdmin = AdminPanelModule;
})();
