/**
 * ==========================================================================
 * HAYOTIY FAN — FULLSCREEN 2.5D RPG SHAHARCHA, BINOLAR ICHKI XONALARI VA
 * KOMIKS / VIZUAL NOVELLA DIALOG TIZIMI (game.js)
 * ==========================================================================
 *   - 100vw × 100vh To‘liq ekranli o‘yin rejimi («Shaharchaga kirish»)
 *   - Boy detallarga ega 12×12 izometrik shaharcha: asfalt yo‘llar, piyodalar
 *     o‘tish joyi, favvora, skameykalar, chiroqlar, mashinalar, bulutlar
 *   - 6 ta o‘ziga xos me’moriy bino (Bozor, Bank/Bankomat, Oshxona/Kafe,
 *     Qurilish/Ta’mir, Shifoxona/Dorixona, Avto-servis/Zapravka)
 *   - Binoning eshigidan ICHKARIGA KIRISH: 6 ta alohida chizilgan xona
 *   - Komiks / Vizual novella uslubidagi NPC suhbat (jonli matn yozilishi,
 *     portret animatsiyasi, tanga/XP uchish effekti)
 */

(() => {
  'use strict';

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function dist(ax, ay, bx, by) {
    return Math.hypot(ax - bx, ay - by);
  }

  class HayotiyTownGame {
    constructor(opts) {
      this.getData = opts.getData;
      this.profileStore = opts.profileStore;
      this.confetti = opts.confetti;
      this.toast = opts.toast;

      this.canvas = document.getElementById('townCanvas');
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      if (!this.canvas || !this.ctx) return;

      // Sahna holati: 'exterior' | 'interior'
      this.scene = 'exterior';
      this.currentInteriorEnv = null;
      this.isFullscreen = false;
      this.isTransitioning = false;

      // Izometrik o‘lchamlar (resizeCanvas orqali dinamik moslanadi)
      this.GRID = 12;
      this.viewW = 1280;
      this.viewH = 720;
      this.TILE_W = 88;
      this.TILE_H = 44;
      this.ORIGIN_X = 640;
      this.ORIGIN_Y = 86;

      // O‘yinchi (tashqari xaritada)
      this.player = {
        x: 5.9,
        y: 6.25,
        speed: 3.3,
        facing: 1,
        walkPhase: 0,
        moving: false,
        target: null // { x, y, enterEnvId?, openDialogAfter? }
      };

      // O‘yinchi (bino ichidagi xonada, normallashtirilgan 0..1 koordinata)
      this.roomPlayer = {
        x: 0.5,
        y: 0.78,
        speed: 0.44,
        facing: 1,
        walkPhase: 0,
        moving: false,
        target: null // { x, y, action?: 'talk' | 'exit' }
      };

      // Boshqaruv
      this.keys = new Set();
      this.joyVec = { x: 0, y: 0 };
      this.hoveredEnvId = null;
      this.nearbyEnv = null;
      this.roomPrompt = null; // 'talk' | 'exit' | null

      // Animatsiya
      this.time = 0;
      this.lastFrame = performance.now();
      this.rafId = null;
      this.isVisible = true;
      this.npcImageCache = new Map();

      // Dialog / Komiks Vizual Novella holati
      this.activeDialogEnv = null;
      this.dialogQuestIndex = 0;
      this.dialogTutorState = null;
      this.typeTimer = null;
      this.typingDone = true;
      this.typingFullScenario = '';
      this.typingFullQuestion = '';

      // Harakatlanayotgan mashinalar (asosiy asfalt ko‘chalar bo‘ylab)
      this.cars = [
        { axis: 'x', lane: 5.26, pos: 1.5, dir: 1, speed: 1.75, color: '#f59e0b', roof: '#fef3c7', isTaxi: true },
        { axis: 'x', lane: 5.74, pos: 10.2, dir: -1, speed: 1.9, color: '#ef4444', roof: '#fee2e2', isTaxi: false },
        { axis: 'y', lane: 5.26, pos: 9.8, dir: -1, speed: 1.65, color: '#3b82f6', roof: '#dbeafe', isTaxi: false },
        { axis: 'y', lane: 5.74, pos: 2.2, dir: 1, speed: 1.55, color: '#10b981', roof: '#d1fae5', isTaxi: false }
      ];

      // Dekor: daraxtlar, butalar, skameykalar, ko‘cha chiroqlari, gullar, bulutlar
      this.trees = [
        { x: 0.75, y: 0.9, s: 1.02 },
        { x: 4.05, y: 0.85, s: 0.86 },
        { x: 7.95, y: 0.85, s: 0.92 },
        { x: 11.2, y: 0.95, s: 1.05 },
        { x: 0.7, y: 4.15, s: 0.88 },
        { x: 11.25, y: 4.15, s: 0.92 },
        { x: 0.7, y: 7.15, s: 0.94 },
        { x: 11.25, y: 7.15, s: 0.9 },
        { x: 0.8, y: 10.95, s: 1.0 },
        { x: 4.15, y: 11.1, s: 0.88 },
        { x: 7.85, y: 11.05, s: 0.9 },
        { x: 11.15, y: 10.9, s: 1.04 },
        { x: 4.35, y: 3.9, s: 0.68 },
        { x: 7.65, y: 3.9, s: 0.68 },
        { x: 4.35, y: 7.3, s: 0.68 },
        { x: 7.65, y: 7.3, s: 0.68 }
      ];

      this.benches = [
        { x: 4.38, y: 4.68, rot: 1 },
        { x: 7.62, y: 4.68, rot: -1 },
        { x: 4.38, y: 6.42, rot: 1 },
        { x: 7.62, y: 6.42, rot: -1 }
      ];

      this.lamps = [
        { x: 4.82, y: 4.35 },
        { x: 7.18, y: 4.35 },
        { x: 4.82, y: 6.72 },
        { x: 7.18, y: 6.72 },
        { x: 1.55, y: 4.82 },
        { x: 10.45, y: 4.82 }
      ];

      this.flowers = [
        { x: 3.85, y: 4.55, c: '#f43f5e' },
        { x: 3.95, y: 6.55, c: '#f59e0b' },
        { x: 8.12, y: 4.55, c: '#a855f7' },
        { x: 8.05, y: 6.55, c: '#ec4899' },
        { x: 4.45, y: 2.95, c: '#fbbf24' },
        { x: 7.55, y: 2.95, c: '#38bdf8' },
        { x: 4.45, y: 8.15, c: '#f43f5e' },
        { x: 7.55, y: 8.15, c: '#fbbf24' }
      ];

      this.clouds = [
        { x: 120, y: 72, s: 1.15, v: 11 },
        { x: 520, y: 50, s: 0.92, v: 8 },
        { x: 960, y: 88, s: 1.28, v: 13 },
        { x: 1180, y: 44, s: 0.85, v: 9.5 }
      ];

      this.cacheElements();
      this.resizeCanvas();
      this.bindControls();
      this.bindJoystick();
      this.bindDialogEvents();
      this.bindVisibility();
      this.renderDistrictBar();
      this.preloadNpcImages();

      window.addEventListener('resize', () => this.resizeCanvas());

      this.profileStore.subscribe(() => {
        this.renderDistrictBar();
        this.updateHud();
        if (this.activeDialogEnv) {
          this.renderDialogStrip();
        }
      });

      this.updateHud();
      this.loop(performance.now());
    }

    cacheElements() {
      this.el = {
        stage: document.getElementById('townStage'),
        wrap: document.getElementById('townCanvasWrap'),
        districtBar: document.getElementById('townDistrictBar'),
        fsQuickbar: document.getElementById('townFsQuickbar'),
        heroPlayBtn: document.getElementById('heroPlayTownBtn'),
        enterFsBtn: document.getElementById('townEnterFullscreenBtn'),
        toggleFsBtn: document.getElementById('townToggleFsBtn'),
        exitFsBtn: document.getElementById('townExitFullscreenBtn'),
        exitInteriorBtn: document.getElementById('townExitInteriorBtn'),
        sceneBadge: document.getElementById('townSceneBadge'),
        veil: document.getElementById('townTransitionVeil'),
        veilLabel: document.getElementById('townTransitionLabel'),
        fxLayer: document.getElementById('townFxLayer'),

        avatarEmoji: document.getElementById('townPlayerAvatarEmoji'),
        playerName: document.getElementById('townPlayerName'),
        locationLabel: document.getElementById('townLocationLabel'),
        visitedCount: document.getElementById('townVisitedCount'),
        totalXp: document.getElementById('townTotalXp'),
        recenterBtn: document.getElementById('townRecenterBtn'),
        interactBtn: document.getElementById('townInteractBtn'),
        interactEmoji: document.getElementById('townInteractEmoji'),
        interactText: document.getElementById('townInteractText'),
        hintStatus: document.getElementById('townHintStatus'),
        joyBase: document.getElementById('joystickBase'),
        joyKnob: document.getElementById('joystickKnob'),

        // Komiks / Visual Novel Dialog
        modal: document.getElementById('npcDialogModal'),
        fxBurst: document.getElementById('npcFxBurst'),
        closeBtn: document.getElementById('npcDialogCloseBtn'),
        portraitWrap: document.querySelector('.npc-portrait-wrap'),
        portrait: document.getElementById('npcDialogPortrait'),
        talkingBadge: document.getElementById('npcTalkingBadge'),
        district: document.getElementById('npcDialogDistrict'),
        progress: document.getElementById('npcDialogProgress'),
        name: document.getElementById('npcDialogName'),
        role: document.getElementById('npcDialogRole'),
        strip: document.getElementById('npcQuestStrip'),
        speechBox: document.getElementById('npcSpeechBox'),
        typeHint: document.getElementById('npcTypewriterHint'),
        subjectChip: document.getElementById('npcSubjectChip'),
        questTitle: document.getElementById('npcQuestTitle'),
        customMedia: document.getElementById('npcCustomMedia'),
        customImage: document.getElementById('npcCustomImage'),
        scenario: document.getElementById('npcScenario'),
        question: document.getElementById('npcQuestion'),
        optionsGrid: document.getElementById('npcOptionsGrid'),
        controls: document.getElementById('npcControls'),
        teachBtn: document.getElementById('npcTeachMeBtn'),
        successPanel: document.getElementById('npcSuccessPanel'),
        earnedXp: document.getElementById('npcEarnedXp'),
        successMsg: document.getElementById('npcSuccessMsg'),
        funFact: document.getElementById('npcFunFact'),
        nextFromSuccessBtn: document.getElementById('npcNextFromSuccessBtn'),
        tutorPanel: document.getElementById('npcTutorPanel'),
        tutorBadge: document.getElementById('npcTutorBadge'),
        tutorSteps: document.getElementById('npcTutorSteps'),
        revealNextBtn: document.getElementById('npcRevealNextBtn'),
        revealAllBtn: document.getElementById('npcRevealAllBtn'),
        nextFromTutorBtn: document.getElementById('npcNextFromTutorBtn')
      };
    }

    /* ---------------- FULLSCREEN GAME MODE ---------------- */
    enterFullscreen() {
      if (this.isFullscreen || !this.el.stage) return;
      this.isFullscreen = true;
      this.el.stage.classList.add('is-fullscreen');
      document.body.classList.add('town-fullscreen-active');
      this.el.exitFsBtn?.removeAttribute('hidden');
      this.renderDistrictBar();
      window.requestAnimationFrame(() => this.resizeCanvas());
      setTimeout(() => this.resizeCanvas(), 120);
      this.updateSceneHud();
    }

    exitFullscreen() {
      if (!this.isFullscreen || !this.el.stage) return;
      this.isFullscreen = false;
      this.el.stage.classList.remove('is-fullscreen');
      document.body.classList.remove('town-fullscreen-active');
      this.el.exitFsBtn?.setAttribute('hidden', '');
      window.requestAnimationFrame(() => this.resizeCanvas());
      setTimeout(() => this.resizeCanvas(), 120);
      this.updateSceneHud();
    }

    resizeCanvas() {
      if (!this.canvas || !this.ctx) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      let w;
      let h;
      if (this.isFullscreen) {
        w = window.innerWidth;
        h = window.innerHeight;
      } else {
        const rect = this.el.wrap?.getBoundingClientRect();
        w = rect && rect.width > 100 ? Math.round(rect.width) : 1120;
        h = clamp(Math.round(w * 0.54), 360, 620);
      }

      this.viewW = w;
      this.viewH = h;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.canvas.style.height = this.isFullscreen ? '100vh' : `${h}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 12x12 orolni ekranga mukammal joylashtirish
      const usableW = w * (this.isFullscreen ? 0.92 : 0.96);
      const usableH = h * (this.isFullscreen ? 0.78 : 0.80);
      const tileByW = usableW / this.GRID;
      const tileByH = (usableH * 2) / this.GRID;
      this.TILE_W = clamp(Math.min(tileByW, tileByH), 46, 108);
      this.TILE_H = this.TILE_W / 2;

      const isoTotalH = this.GRID * this.TILE_H;
      this.ORIGIN_X = w / 2;
      this.ORIGIN_Y = Math.max(this.isFullscreen ? 88 : 58, (h - isoTotalH) / 2 + (this.isFullscreen ? 34 : 18));
    }

    /* ---------------- BINOGA KIRISH / CHIQISH ---------------- */
    playTransition(label, onMid) {
      if (this.isTransitioning) return;
      this.isTransitioning = true;
      if (this.el.veilLabel) this.el.veilLabel.textContent = label;
      this.el.veil?.classList.add('active');
      this.keys.clear();
      this.joyVec = { x: 0, y: 0 };

      setTimeout(() => {
        onMid?.();
        setTimeout(() => {
          this.el.veil?.classList.remove('active');
          this.isTransitioning = false;
        }, 180);
      }, 250);
    }

    enterBuilding(env, openDialogAfter = false) {
      if (!env || this.isTransitioning) return;
      this.profileStore.markNpcVisited(env.id);

      this.playTransition(`${env.icon} ${env.label} ichiga kirilmoqda...`, () => {
        this.scene = 'interior';
        this.currentInteriorEnv = env;
        this.roomPlayer.x = 0.5;
        this.roomPlayer.y = 0.77;
        this.roomPlayer.target = null;
        this.roomPlayer.moving = false;
        this.player.target = null;
        this.updateSceneHud();

        if (openDialogAfter) {
          setTimeout(() => {
            if (this.scene === 'interior' && this.currentInteriorEnv?.id === env.id) {
              this.openDialog(env);
            }
          }, 260);
        }
      });
    }

    exitBuilding() {
      if (this.scene !== 'interior' || this.isTransitioning) return;
      const env = this.currentInteriorEnv;
      this.playTransition('🏙️ Shaharchaga chiqilmoqda...', () => {
        this.scene = 'exterior';
        if (env) {
          const door = this.getDoorPos(env);
          this.player.x = clamp(door.x, 0.8, this.GRID - 0.8);
          this.player.y = clamp(door.y + 0.55, 0.8, this.GRID - 0.8);
        }
        this.player.target = null;
        this.currentInteriorEnv = null;
        this.updateSceneHud();
      });
    }

    updateSceneHud() {
      if (this.scene === 'interior' && this.currentInteriorEnv) {
        this.el.exitInteriorBtn?.removeAttribute('hidden');
        if (this.el.sceneBadge) {
          this.el.sceneBadge.textContent = `${this.currentInteriorEnv.icon} ${this.currentInteriorEnv.label} (Ichkari)`;
          this.el.sceneBadge.classList.add('is-interior');
        }
        if (this.el.locationLabel) this.el.locationLabel.textContent = this.currentInteriorEnv.fullName;
      } else {
        this.el.exitInteriorBtn?.setAttribute('hidden', '');
        if (this.el.sceneBadge) {
          this.el.sceneBadge.textContent = '🏙️ Shaharcha';
          this.el.sceneBadge.classList.remove('is-interior');
        }
      }
      this.renderDistrictBar();
    }

    /* ---------------- MA'LUMOTLAR ---------------- */
    refreshData() {
      this.preloadNpcImages();
      this.renderDistrictBar();
      this.updateHud();
      if (this.activeDialogEnv) {
        const freshEnv = this.getData().environments.find((e) => e.id === this.activeDialogEnv.id);
        if (freshEnv) {
          this.activeDialogEnv = freshEnv;
          this.renderDialogContent();
        }
      }
    }

    preloadNpcImages() {
      const envs = this.getData().environments || [];
      envs.forEach((env) => {
        if (env.npcImage && !this.npcImageCache.has(env.npcImage)) {
          const img = new Image();
          img.src = env.npcImage;
          this.npcImageCache.set(env.npcImage, img);
        }
      });
    }

    getQuestsForEnv(envId) {
      const data = this.getData();
      const out = [];
      (data.subjects || []).forEach((sub) => {
        const list = data.questsBySubject[sub.questsKey] || [];
        list.forEach((q) => {
          if (q.env === envId) out.push(q);
        });
      });
      return out;
    }

    getEnvProgress(envId) {
      const qs = this.getQuestsForEnv(envId);
      const solved = this.profileStore.state.solvedQuests;
      const done = qs.filter((q) => Boolean(solved[q.id])).length;
      return { done, total: qs.length };
    }

    getDoorPos(env) {
      return { x: env.mapX, y: env.mapY + 1.05 };
    }

    /* ---------------- IZOMETRIK PROYEKSIYA ---------------- */
    isoToScreen(gx, gy, gz = 0) {
      const scale = this.TILE_W / 88;
      const sx = this.ORIGIN_X + (gx - gy) * (this.TILE_W / 2);
      const sy = this.ORIGIN_Y + (gx + gy) * (this.TILE_H / 2) - gz * scale;
      return { x: sx, y: sy };
    }

    screenToIso(sx, sy) {
      const dx = sx - this.ORIGIN_X;
      const dy = sy - this.ORIGIN_Y;
      const gx = (dx / (this.TILE_W / 2) + dy / (this.TILE_H / 2)) / 2;
      const gy = (dy / (this.TILE_H / 2) - dx / (this.TILE_W / 2)) / 2;
      return { x: gx, y: gy };
    }

    getPointerPos(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top
      };
    }

    /* ---------------- BOSHQARUVLAR ---------------- */
    bindControls() {
      const moveCodes = new Set([
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
        'KeyW', 'KeyA', 'KeyS', 'KeyD'
      ]);

      // Hero va inline tugmalar orqali Fullscreen rejimga kirish
      this.el.heroPlayBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        this.enterFullscreen();
      });
      this.el.enterFsBtn?.addEventListener('click', () => this.enterFullscreen());
      this.el.toggleFsBtn?.addEventListener('click', () => this.enterFullscreen());
      this.el.exitFsBtn?.addEventListener('click', () => this.exitFullscreen());
      this.el.exitInteriorBtn?.addEventListener('click', () => this.exitBuilding());

      // Klaviatura boshqaruvi
      window.addEventListener('keydown', (e) => {
        const tag = (e.target?.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

        // Dialog ochiq bo‘lsa 1-4 javob va Enter keyingi
        if (this.activeDialogEnv) {
          if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
            const idx = Number(e.code.replace('Digit', '')) - 1;
            const btns = this.el.optionsGrid?.querySelectorAll('.option-btn');
            if (btns?.[idx] && !btns[idx].disabled) {
              btns[idx].click();
            }
          } else if (e.code === 'Enter') {
            if (this.el.successPanel && !this.el.successPanel.hasAttribute('hidden')) {
              this.el.nextFromSuccessBtn?.click();
            } else if (this.el.nextFromTutorBtn && !this.el.nextFromTutorBtn.hasAttribute('hidden')) {
              this.el.nextFromTutorBtn.click();
            }
          }
          return;
        }

        if (this.anyModalOpen()) return;

        if (e.key === 'Escape') {
          if (this.scene === 'interior') {
            this.exitBuilding();
            return;
          }
          if (this.isFullscreen) {
            this.exitFullscreen();
            return;
          }
        }

        if (moveCodes.has(e.code)) {
          if (e.code.startsWith('Arrow') && (this.isFullscreen || this.isCanvasInView())) {
            e.preventDefault();
          }
          this.keys.add(e.code);
          this.player.target = null;
          this.roomPlayer.target = null;
        } else if ((e.code === 'KeyE' || e.code === 'Space') && (this.isFullscreen || this.isCanvasInView())) {
          if (this.scene === 'exterior' && this.nearbyEnv) {
            e.preventDefault();
            this.enterBuilding(this.nearbyEnv, false);
          } else if (this.scene === 'interior') {
            if (this.roomPrompt === 'talk' && this.currentInteriorEnv) {
              e.preventDefault();
              this.openDialog(this.currentInteriorEnv);
            } else if (this.roomPrompt === 'exit') {
              e.preventDefault();
              this.exitBuilding();
            }
          }
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keys.delete(e.code);
      });

      window.addEventListener('blur', () => {
        this.keys.clear();
        this.joyVec = { x: 0, y: 0 };
      });

      // Canvas click: tashqarida yurish / bino eshigiga kirish, ichkarida yurish / NPC / Chiqish
      this.canvas.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        if (this.isTransitioning) return;
        const pt = this.getPointerPos(e.clientX, e.clientY);

        if (this.scene === 'interior') {
          const nx = clamp(pt.x / Math.max(1, this.viewW), 0.12, 0.88);
          const ny = clamp(pt.y / Math.max(1, this.viewH), 0.44, 0.88);
          const npcX = 0.5;
          const npcY = 0.48;
          const exitX = 0.5;
          const exitY = 0.86;

          if (dist(nx, ny, npcX, npcY - 0.06) < 0.14) {
            this.roomPlayer.target = { x: 0.5, y: 0.57, action: 'talk' };
          } else if (dist(nx, ny, exitX, exitY) < 0.12) {
            this.roomPlayer.target = { x: 0.5, y: 0.86, action: 'exit' };
          } else {
            this.roomPlayer.target = { x: nx, y: ny, action: null };
          }
          return;
        }

        // Exterior scene click
        const envs = this.getData().environments || [];
        let clickedEnv = null;
        const hitR = 62 * (this.TILE_W / 88);
        for (const env of envs) {
          const bPos = this.isoToScreen(env.mapX, env.mapY, 30);
          const dPos = this.isoToScreen(env.mapX, env.mapY + 1.05, 14);
          if (dist(pt.x, pt.y, bPos.x, bPos.y) < hitR || dist(pt.x, pt.y, dPos.x, dPos.y) < 38) {
            clickedEnv = env;
            break;
          }
        }

        if (clickedEnv) {
          this.walkToDistrict(clickedEnv, true, false);
          return;
        }

        const iso = this.screenToIso(pt.x, pt.y);
        if (iso.x >= 0.4 && iso.x <= this.GRID - 0.4 && iso.y >= 0.4 && iso.y <= this.GRID - 0.4) {
          this.player.target = {
            x: clamp(iso.x, 0.7, this.GRID - 0.7),
            y: clamp(iso.y, 0.7, this.GRID - 0.7),
            enterEnvId: null
          };
        }
      });

      this.canvas.addEventListener('pointermove', (e) => {
        const pt = this.getPointerPos(e.clientX, e.clientY);
        if (this.scene === 'interior') {
          const nx = pt.x / Math.max(1, this.viewW);
          const ny = pt.y / Math.max(1, this.viewH);
          const overNpc = dist(nx, ny, 0.5, 0.42) < 0.13;
          const overExit = dist(nx, ny, 0.5, 0.86) < 0.11;
          this.canvas.style.cursor = (overNpc || overExit) ? 'pointer' : 'crosshair';
          return;
        }

        const envs = this.getData().environments || [];
        const hitR = 60 * (this.TILE_W / 88);
        let found = null;
        for (const env of envs) {
          const bPos = this.isoToScreen(env.mapX, env.mapY, 30);
          const dPos = this.isoToScreen(env.mapX, env.mapY + 1.05, 14);
          if (dist(pt.x, pt.y, bPos.x, bPos.y) < hitR || dist(pt.x, pt.y, dPos.x, dPos.y) < 38) {
            found = env.id;
            break;
          }
        }
        this.hoveredEnvId = found;
        this.canvas.style.cursor = found ? 'pointer' : 'crosshair';
      });

      this.el.interactBtn?.addEventListener('click', () => {
        if (this.scene === 'exterior' && this.nearbyEnv) {
          this.enterBuilding(this.nearbyEnv, false);
        } else if (this.scene === 'interior') {
          if (this.roomPrompt === 'talk' && this.currentInteriorEnv) {
            this.openDialog(this.currentInteriorEnv);
          } else if (this.roomPrompt === 'exit') {
            this.exitBuilding();
          }
        }
      });

      this.el.recenterBtn?.addEventListener('click', () => {
        if (this.scene === 'interior') {
          this.exitBuilding();
        } else {
          this.player.target = { x: 5.9, y: 6.25, enterEnvId: null };
        }
      });
    }

    bindJoystick() {
      const base = this.el.joyBase;
      const knob = this.el.joyKnob;
      if (!base || !knob) return;

      const maxR = 28;
      let activeId = null;

      const updateKnob = (clientX, clientY) => {
        const rect = base.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const len = Math.hypot(dx, dy);
        if (len > maxR) {
          dx = (dx / len) * maxR;
          dy = (dy / len) * maxR;
        }
        knob.style.transform = `translate(${dx}px, ${dy}px)`;
        this.joyVec.x = dx / maxR;
        this.joyVec.y = dy / maxR;
        this.player.target = null;
        this.roomPlayer.target = null;
      };

      const resetKnob = () => {
        activeId = null;
        knob.style.transform = 'translate(0px, 0px)';
        this.joyVec.x = 0;
        this.joyVec.y = 0;
      };

      base.addEventListener('pointerdown', (e) => {
        activeId = e.pointerId;
        base.setPointerCapture?.(e.pointerId);
        updateKnob(e.clientX, e.clientY);
      });
      base.addEventListener('pointermove', (e) => {
        if (e.pointerId !== activeId) return;
        updateKnob(e.clientX, e.clientY);
      });
      base.addEventListener('pointerup', (e) => {
        if (e.pointerId === activeId) resetKnob();
      });
      base.addEventListener('pointercancel', resetKnob);
    }

    bindVisibility() {
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(
          (entries) => {
            this.isVisible = entries[0]?.isIntersecting ?? true;
          },
          { threshold: 0.05 }
        );
        io.observe(this.canvas);
      }
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) this.lastFrame = performance.now();
      });
    }

    isCanvasInView() {
      const rect = this.canvas.getBoundingClientRect();
      return rect.bottom > 40 && rect.top < window.innerHeight - 40;
    }

    anyModalOpen() {
      return ['npcDialogModal', 'profileModal', 'authModal', 'adminModal'].some((id) => {
        const el = document.getElementById(id);
        return el && !el.hasAttribute('hidden');
      });
    }

    walkToDistrict(env, enterAfter = true, openDialogAfter = false) {
      if (this.scene === 'interior') {
        if (this.currentInteriorEnv?.id === env.id) {
          this.openDialog(env);
        } else {
          this.enterBuilding(env, openDialogAfter);
        }
        return;
      }
      const door = this.getDoorPos(env);
      this.player.target = {
        x: clamp(door.x, 0.8, this.GRID - 0.8),
        y: clamp(door.y + 0.15, 0.8, this.GRID - 0.8),
        enterEnvId: enterAfter ? env.id : null,
        openDialogAfter
      };
    }

    renderDistrictBar() {
      const envs = this.getData().environments || [];
      if (this.el.districtBar) {
        this.el.districtBar.innerHTML = envs
          .map((env) => {
            const { done, total } = this.getEnvProgress(env.id);
            const allDone = total > 0 && done >= total;
            return `
              <button type="button" class="district-chip${allDone ? ' done' : ''}" data-go-env="${env.id}">
                <span class="chip-dot" style="background:${escapeHtml(env.buildingColor || '#10b981')};"></span>
                <span>${env.icon} ${escapeHtml(env.label)}</span>
                <span class="chip-prog">${done}/${total}${allDone ? ' ✓' : ''}</span>
              </button>
            `;
          })
          .join('');

        this.el.districtBar.querySelectorAll('[data-go-env]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const env = envs.find((e) => e.id === btn.dataset.goEnv);
            if (env) {
              this.walkToDistrict(env, true, false);
              if (!this.isFullscreen) {
                this.el.stage?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
            }
          });
        });
      }

      // Fullscreen ichidagi tezkor bino almashtirish paneli
      if (this.el.fsQuickbar) {
        this.el.fsQuickbar.innerHTML = envs
          .map((env) => {
            const { done, total } = this.getEnvProgress(env.id);
            const isActive = this.scene === 'interior' && this.currentInteriorEnv?.id === env.id;
            return `
              <button type="button" class="town-fs-qchip${isActive ? ' active' : ''}" data-fs-env="${env.id}">
                <span>${env.icon}</span>
                <span>${escapeHtml(env.label)}</span>
                <small>${done}/${total}</small>
              </button>
            `;
          })
          .join('');

        this.el.fsQuickbar.querySelectorAll('[data-fs-env]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const env = envs.find((e) => e.id === btn.dataset.fsEnv);
            if (env) this.enterBuilding(env, false);
          });
        });
      }
    }

    updateHud() {
      const snap = this.profileStore.getSnapshot();
      const data = this.getData();
      const av = (data.avatars || []).find((a) => a.id === snap.state.avatarId) || data.avatars?.[0];

      if (this.el.avatarEmoji) this.el.avatarEmoji.textContent = av?.emoji || '🧑‍🎓';
      if (this.el.playerName) this.el.playerName.textContent = snap.state.name;
      if (this.el.totalXp) this.el.totalXp.textContent = String(snap.state.totalXp);
      const visited = Array.isArray(snap.state.visitedNpcs) ? snap.state.visitedNpcs.length : 0;
      const totalEnvs = (data.environments || []).length;
      if (this.el.visitedCount) this.el.visitedCount.textContent = `${visited} / ${totalEnvs}`;
    }

    /* ---------------- UCHIB CHIQUVCHI TANGA / XP EFFEKT ---------------- */
    spawnFxBurst(targetEl, label, isXp = true) {
      if (!targetEl) return;
      const rect = targetEl.getBoundingClientRect();
      const baseX = rect.width ? rect.width * 0.5 : window.innerWidth * 0.5;
      const baseY = rect.height ? rect.height * 0.48 : window.innerHeight * 0.48;

      const badge = document.createElement('span');
      badge.className = `fx-float-token${isXp ? ' is-xp' : ''}`;
      badge.textContent = label;
      badge.style.left = `${baseX}px`;
      badge.style.top = `${baseY}px`;
      badge.style.setProperty('--fx-drift', '0px');
      targetEl.appendChild(badge);
      setTimeout(() => badge.remove(), 1400);

      // Uchib chiquvchi tangalar / uchqunlar
      const icons = isXp ? ['🪙', '✨', '🪙', '⭐', '🪙'] : ['💡', '✨', '⭐'];
      icons.forEach((ic, idx) => {
        const coin = document.createElement('span');
        coin.className = 'fx-float-token is-coin';
        coin.textContent = ic;
        const spread = (idx - (icons.length - 1) / 2) * 38;
        coin.style.left = `${baseX + spread * 0.35}px`;
        coin.style.top = `${baseY + 8}px`;
        coin.style.animationDelay = `${idx * 0.06}s`;
        coin.style.setProperty('--fx-drift', `${spread * 1.4}px`);
        targetEl.appendChild(coin);
        setTimeout(() => coin.remove(), 1500);
      });
    }

    /* ---------------- FIZIKA VA HARAKAT ---------------- */
    update(dt) {
      this.time += dt;

      // Bulutlar
      for (const c of this.clouds) {
        c.x += c.v * dt;
        if (c.x > this.viewW + 140) c.x = -140;
      }

      // Mashinalar
      for (const car of this.cars) {
        car.pos += car.dir * car.speed * dt;
        if (car.dir > 0 && car.pos > this.GRID + 0.8) car.pos = -0.8;
        if (car.dir < 0 && car.pos < -0.8) car.pos = this.GRID + 0.8;
      }

      if (this.isTransitioning || this.anyModalOpen()) return;

      // Ekran yo‘nalishi (WASD / Strelka / Joystick)
      let screenDx = 0;
      let screenDy = 0;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) screenDx -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) screenDx += 1;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) screenDy -= 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) screenDy += 1;

      if (screenDx === 0 && screenDy === 0 && Math.hypot(this.joyVec.x, this.joyVec.y) > 0.08) {
        screenDx = this.joyVec.x;
        screenDy = this.joyVec.y;
      }

      if (this.scene === 'interior') {
        this.updateInterior(dt, screenDx, screenDy);
      } else {
        this.updateExterior(dt, screenDx, screenDy);
      }
    }

    updateExterior(dt, screenDx, screenDy) {
      let vx = 0;
      let vy = 0;
      if (Math.hypot(screenDx, screenDy) > 0.05) {
        vx = screenDx + screenDy;
        vy = screenDy - screenDx;
        const len = Math.hypot(vx, vy);
        if (len > 0) {
          vx /= len;
          vy /= len;
        }
      } else if (this.player.target) {
        const dx = this.player.target.x - this.player.x;
        const dy = this.player.target.y - this.player.y;
        const d = Math.hypot(dx, dy);
        if (d < 0.16) {
          const enterEnvId = this.player.target.enterEnvId;
          const openDialogAfter = this.player.target.openDialogAfter;
          this.player.target = null;
          if (enterEnvId) {
            const env = (this.getData().environments || []).find((e) => e.id === enterEnvId);
            if (env) this.enterBuilding(env, openDialogAfter);
          }
        } else {
          vx = dx / d;
          vy = dy / d;
        }
      }

      const speed = this.player.speed;
      if (Math.hypot(vx, vy) > 0.05) {
        let nextX = clamp(this.player.x + vx * speed * dt, 0.7, this.GRID - 0.7);
        let nextY = clamp(this.player.y + vy * speed * dt, 0.7, this.GRID - 0.7);

        const envs = this.getData().environments || [];
        for (const env of envs) {
          const d = dist(nextX, nextY, env.mapX, env.mapY);
          const minR = 0.88;
          if (d < minR && d > 0.001) {
            nextX = env.mapX + ((nextX - env.mapX) / d) * minR;
            nextY = env.mapY + ((nextY - env.mapY) / d) * minR;
          }
        }

        // Favvora to‘qnashuvi
        const fd = dist(nextX, nextY, 6.0, 5.5);
        if (fd < 0.72 && fd > 0.001) {
          nextX = 6.0 + ((nextX - 6.0) / fd) * 0.72;
          nextY = 5.5 + ((nextY - 5.5) / fd) * 0.72;
        }

        const isoScreenDir = vx - vy;
        if (Math.abs(isoScreenDir) > 0.08) this.player.facing = isoScreenDir >= 0 ? 1 : -1;

        this.player.x = nextX;
        this.player.y = nextY;
        this.player.moving = true;
        this.player.walkPhase += dt * 11;
      } else {
        this.player.moving = false;
      }

      // Eshikka yaqinlashishni tekshirish
      const envs = this.getData().environments || [];
      let closest = null;
      let bestDist = 1.95;
      for (const env of envs) {
        const door = this.getDoorPos(env);
        const d = dist(this.player.x, this.player.y, door.x, door.y);
        if (d < bestDist) {
          bestDist = d;
          closest = env;
        }
      }
      this.nearbyEnv = closest;

      if (this.el.interactBtn) {
        if (closest) {
          const { done, total } = this.getEnvProgress(closest.id);
          this.el.interactEmoji.textContent = '🚪';
          this.el.interactText.textContent = `${closest.label}ga kirish (${done}/${total})`;
          this.el.interactBtn.removeAttribute('hidden');
          if (this.el.locationLabel) this.el.locationLabel.textContent = closest.fullName;
          if (this.el.hintStatus) this.el.hintStatus.textContent = `${closest.label} ichiga kirish uchun [E] bosing`;
        } else {
          this.el.interactBtn.setAttribute('hidden', '');
          if (this.el.locationLabel) this.el.locationLabel.textContent = 'Markaziy maydon';
          if (this.el.hintStatus) this.el.hintStatus.textContent = 'Bino eshigiga boring yoki ustiga bosing!';
        }
      }
    }

    updateInterior(dt, screenDx, screenDy) {
      let vx = 0;
      let vy = 0;
      if (Math.hypot(screenDx, screenDy) > 0.05) {
        vx = screenDx;
        vy = screenDy;
        const len = Math.hypot(vx, vy);
        vx /= len;
        vy /= len;
      } else if (this.roomPlayer.target) {
        const dx = this.roomPlayer.target.x - this.roomPlayer.x;
        const dy = this.roomPlayer.target.y - this.roomPlayer.y;
        const d = Math.hypot(dx, dy);
        if (d < 0.025) {
          const action = this.roomPlayer.target.action;
          this.roomPlayer.target = null;
          if (action === 'talk' && this.currentInteriorEnv) {
            this.openDialog(this.currentInteriorEnv);
          } else if (action === 'exit') {
            this.exitBuilding();
          }
        } else {
          vx = dx / d;
          vy = dy / d;
        }
      }

      if (Math.hypot(vx, vy) > 0.05) {
        this.roomPlayer.x = clamp(this.roomPlayer.x + vx * this.roomPlayer.speed * dt, 0.14, 0.86);
        this.roomPlayer.y = clamp(this.roomPlayer.y + vy * this.roomPlayer.speed * dt, 0.50, 0.88);
        if (Math.abs(vx) > 0.05) this.roomPlayer.facing = vx >= 0 ? 1 : -1;
        this.roomPlayer.moving = true;
        this.roomPlayer.walkPhase += dt * 11;
      } else {
        this.roomPlayer.moving = false;
      }

      const dNpc = dist(this.roomPlayer.x, this.roomPlayer.y, 0.5, 0.54);
      const dExit = dist(this.roomPlayer.x, this.roomPlayer.y, 0.5, 0.87);

      if (dNpc < 0.17 && this.currentInteriorEnv) {
        this.roomPrompt = 'talk';
        const { done, total } = this.getEnvProgress(this.currentInteriorEnv.id);
        if (this.el.interactEmoji) this.el.interactEmoji.textContent = '💬';
        if (this.el.interactText) this.el.interactText.textContent = `${this.currentInteriorEnv.npcName} bilan suhbat (${done}/${total})`;
        this.el.interactBtn?.removeAttribute('hidden');
        if (this.el.hintStatus) this.el.hintStatus.textContent = `Suhbatlashish uchun [E] bosing`;
      } else if (dExit < 0.10) {
        this.roomPrompt = 'exit';
        if (this.el.interactEmoji) this.el.interactEmoji.textContent = '🚪';
        if (this.el.interactText) this.el.interactText.textContent = 'Shaharchaga chiqish';
        this.el.interactBtn?.removeAttribute('hidden');
        if (this.el.hintStatus) this.el.hintStatus.textContent = `Tashqariga chiqish uchun [E] bosing`;
      } else {
        this.roomPrompt = null;
        this.el.interactBtn?.setAttribute('hidden', '');
        if (this.el.hintStatus) this.el.hintStatus.textContent = 'NPC oldiga boring yoki pastki eshikdan chiqing';
      }
    }

    isDark() {
      return document.documentElement.getAttribute('data-theme') === 'dark';
    }

    /* ---------------- ASOSIY RENDER ---------------- */
    draw() {
      if (this.scene === 'interior' && this.currentInteriorEnv) {
        this.drawInteriorScene(this.ctx, this.currentInteriorEnv, this.isDark());
      } else {
        this.drawExteriorScene(this.ctx, this.isDark());
      }
    }

    /* ==================== TASHQARI SHAHARCHA ==================== */
    drawExteriorScene(ctx, dark) {
      const w = this.viewW;
      const h = this.viewH;

      // Boy osmon gradienti
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      if (dark) {
        sky.addColorStop(0, '#071124');
        sky.addColorStop(0.5, '#0f223d');
        sky.addColorStop(1, '#0e2938');
      } else {
        sky.addColorStop(0, '#93c5fd');
        sky.addColorStop(0.38, '#dbeafe');
        sky.addColorStop(0.75, '#dcfce7');
        sky.addColorStop(1, '#a7f3d0');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Quyosh / Oy
      ctx.save();
      if (dark) {
        ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
        ctx.beginPath();
        ctx.arc(w - 110, 86, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#071124';
        ctx.beginPath();
        ctx.arc(w - 100, 80, 22, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const sunGlow = ctx.createRadialGradient(w - 120, 84, 12, w - 120, 84, 90);
        sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
        sunGlow.addColorStop(0.5, 'rgba(253, 224, 71, 0.35)');
        sunGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = sunGlow;
        ctx.beginPath();
        ctx.arc(w - 120, 84, 90, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Harakatlanuvchi bulutlar
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(148,163,184,0.12)' : 'rgba(255,255,255,0.78)';
      for (const c of this.clouds) {
        ctx.beginPath();
        ctx.arc(c.x, c.y, 20 * c.s, 0, Math.PI * 2);
        ctx.arc(c.x + 22 * c.s, c.y - 7 * c.s, 25 * c.s, 0, Math.PI * 2);
        ctx.arc(c.x + 48 * c.s, c.y, 19 * c.s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Orol qalinligi
      this.drawIslandBase(ctx, dark);

      // Kataklar: maysa, yo‘lak, asfalt yo‘llar va markaziy maydon
      for (let gx = 0; gx < this.GRID; gx += 1) {
        for (let gy = 0; gy < this.GRID; gy += 1) {
          this.drawTile(ctx, gx, gy, dark);
        }
      }

      // Asfalt chiziqlari va piyodalar o‘tish joyi (Zebra)
      this.drawRoadMarkings(ctx, dark);

      // Gulzorlar (tekis yer dekor)
      for (const fl of this.flowers) {
        const fp = this.isoToScreen(fl.x, fl.y);
        ctx.save();
        ctx.fillStyle = dark ? '#065f46' : '#16a34a';
        ctx.beginPath();
        ctx.ellipse(fp.x, fp.y, 9, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = fl.c;
        ctx.beginPath();
        ctx.arc(fp.x - 4, fp.y - 2, 2.3, 0, Math.PI * 2);
        ctx.arc(fp.x + 3, fp.y - 3, 2.4, 0, Math.PI * 2);
        ctx.arc(fp.x, fp.y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Click-to-move halqa
      if (this.player.target) {
        const tp = this.isoToScreen(this.player.target.x, this.player.target.y, 1);
        const pulse = (Math.sin(this.time * 8) + 1) * 0.5;
        ctx.save();
        ctx.strokeStyle = dark ? '#34d399' : '#059669';
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.85 - pulse * 0.35;
        ctx.beginPath();
        ctx.ellipse(tp.x, tp.y, 10 + pulse * 8, 5 + pulse * 4, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Depth-sorted obyektlar
      const renderables = [];

      renderables.push({
        depth: 6.0 + 5.5,
        draw: () => this.drawFountain(ctx, 6.0, 5.5, dark)
      });

      for (const b of this.benches) {
        renderables.push({
          depth: b.x + b.y,
          draw: () => this.drawBench(ctx, b.x, b.y, b.rot, dark)
        });
      }

      for (const t of this.trees) {
        renderables.push({
          depth: t.x + t.y,
          draw: () => this.drawTree(ctx, t.x, t.y, t.s, dark)
        });
      }

      for (const l of this.lamps) {
        renderables.push({
          depth: l.x + l.y,
          draw: () => this.drawLamp(ctx, l.x, l.y, dark)
        });
      }

      for (const car of this.cars) {
        const cx = car.axis === 'x' ? car.pos : car.lane;
        const cy = car.axis === 'y' ? car.pos : car.lane;
        if (cx >= 0 && cx <= this.GRID && cy >= 0 && cy <= this.GRID) {
          renderables.push({
            depth: cx + cy + 0.05,
            draw: () => this.drawCar(ctx, cx, cy, car, dark)
          });
        }
      }

      const envs = this.getData().environments || [];
      for (const env of envs) {
        renderables.push({
          depth: env.mapX + env.mapY,
          draw: () => this.drawCustomBuilding(ctx, env, dark)
        });
        const dp = this.getDoorPos(env);
        renderables.push({
          depth: dp.x + dp.y - 0.15,
          draw: () => this.drawDoorBeacon(ctx, env, dp.x, dp.y)
        });
      }

      renderables.push({
        depth: this.player.x + this.player.y,
        draw: () => this.drawPlayer(ctx, dark)
      });

      renderables.sort((a, b) => a.depth - b.depth);
      for (const r of renderables) r.draw();

      // Eng ustki yorliqlar
      for (const env of envs) {
        this.drawDistrictTag(ctx, env, dark);
      }
    }

    drawIslandBase(ctx, dark) {
      const top = this.isoToScreen(0, 0);
      const right = this.isoToScreen(this.GRID, 0);
      const bottom = this.isoToScreen(this.GRID, this.GRID);
      const left = this.isoToScreen(0, this.GRID);
      const thickness = 26 * (this.TILE_W / 88);

      ctx.save();
      // Soya
      ctx.fillStyle = dark ? 'rgba(0,0,0,0.52)' : 'rgba(15,23,42,0.16)';
      ctx.beginPath();
      ctx.moveTo(left.x, left.y + thickness + 12);
      ctx.lineTo(bottom.x, bottom.y + thickness + 20);
      ctx.lineTo(right.x, right.y + thickness + 12);
      ctx.lineTo(top.x, top.y + thickness + 6);
      ctx.closePath();
      ctx.fill();

      // Chap yer qatlami
      ctx.fillStyle = dark ? '#1e293b' : '#b45309';
      ctx.beginPath();
      ctx.moveTo(left.x, left.y);
      ctx.lineTo(bottom.x, bottom.y);
      ctx.lineTo(bottom.x, bottom.y + thickness);
      ctx.lineTo(left.x, left.y + thickness);
      ctx.closePath();
      ctx.fill();

      // O‘ng yer qatlami
      ctx.fillStyle = dark ? '#0f172a' : '#78350f';
      ctx.beginPath();
      ctx.moveTo(bottom.x, bottom.y);
      ctx.lineTo(right.x, right.y);
      ctx.lineTo(right.x, right.y + thickness);
      ctx.lineTo(bottom.x, bottom.y + thickness);
      ctx.closePath();
      ctx.fill();

      // Tosh chet chizig‘i
      ctx.fillStyle = dark ? '#334155' : '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(left.x, left.y);
      ctx.lineTo(bottom.x, bottom.y);
      ctx.lineTo(bottom.x, bottom.y + 5);
      ctx.lineTo(left.x, left.y + 5);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(bottom.x, bottom.y);
      ctx.lineTo(right.x, right.y);
      ctx.lineTo(right.x, right.y + 5);
      ctx.lineTo(bottom.x, bottom.y + 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawTile(ctx, gx, gy, dark) {
      const p0 = this.isoToScreen(gx, gy);
      const p1 = this.isoToScreen(gx + 1, gy);
      const p2 = this.isoToScreen(gx + 1, gy + 1);
      const p3 = this.isoToScreen(gx, gy + 1);

      const isAsphalt = gy === 5 || gx === 5;
      const isPlaza = gx >= 4 && gx <= 7 && gy >= 4 && gy <= 6 && !isAsphalt;
      const isSidewalk =
        ((gx === 2 || gx === 9) && gy >= 2 && gy <= 9) ||
        ((gy === 2 || gy === 8) && gx >= 2 && gx <= 9) ||
        gx === 4 || gx === 6 || gy === 4 || gy === 6;

      let fill;
      if (isAsphalt) {
        fill = (gx + gy) % 2 === 0
          ? (dark ? '#1f2937' : '#334155')
          : (dark ? '#253041' : '#3b485c');
      } else if (isPlaza) {
        fill = (gx + gy) % 2 === 0
          ? (dark ? '#3b4a62' : '#f1f5f9')
          : (dark ? '#303e54' : '#e2e8f0');
      } else if (isSidewalk) {
        fill = (gx + gy) % 2 === 0
          ? (dark ? '#475569' : '#d6d3d1')
          : (dark ? '#3e4c5f' : '#e7e5e4');
      } else {
        fill = (gx + gy) % 2 === 0
          ? (dark ? '#13352f' : '#86efac')
          : (dark ? '#174038' : '#6ee7b7');
      }

      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();

      ctx.strokeStyle = isAsphalt
        ? 'rgba(255,255,255,0.03)'
        : (dark ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.06)');
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    drawRoadMarkings(ctx, dark) {
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 7]);

      // Gorizontal asfalt yo‘l markaz chizig‘i
      const hx1 = this.isoToScreen(0.15, 5.5);
      const hx2 = this.isoToScreen(4.2, 5.5);
      ctx.beginPath(); ctx.moveTo(hx1.x, hx1.y); ctx.lineTo(hx2.x, hx2.y); ctx.stroke();

      const hx3 = this.isoToScreen(6.8, 5.5);
      const hx4 = this.isoToScreen(11.85, 5.5);
      ctx.beginPath(); ctx.moveTo(hx3.x, hx3.y); ctx.lineTo(hx4.x, hx4.y); ctx.stroke();

      // Vertikal asfalt yo‘l markaz chizig‘i
      const vy1 = this.isoToScreen(5.5, 0.15);
      const vy2 = this.isoToScreen(5.5, 4.2);
      ctx.beginPath(); ctx.moveTo(vy1.x, vy1.y); ctx.lineTo(vy2.x, vy2.y); ctx.stroke();

      const vy3 = this.isoToScreen(5.5, 6.8);
      const vy4 = this.isoToScreen(5.5, 11.85);
      ctx.beginPath(); ctx.moveTo(vy3.x, vy3.y); ctx.lineTo(vy4.x, vy4.y); ctx.stroke();
      ctx.setLineDash([]);

      // Piyodalar o‘tish joyi (Zebra crosswalks)
      ctx.strokeStyle = dark ? 'rgba(248,250,252,0.8)' : 'rgba(255,255,255,0.92)';
      ctx.lineWidth = 3.2;
      for (let i = 0; i < 4; i += 1) {
        const off = 0.18 + i * 0.21;
        // Chap zebra
        let a = this.isoToScreen(4.45, 5 + off);
        let b = this.isoToScreen(4.85, 5 + off);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        // O‘ng zebra
        a = this.isoToScreen(6.15, 5 + off);
        b = this.isoToScreen(6.55, 5 + off);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        // Yuqori zebra
        a = this.isoToScreen(5 + off, 4.45);
        b = this.isoToScreen(5 + off, 4.85);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        // Pastki zebra
        a = this.isoToScreen(5 + off, 6.15);
        b = this.isoToScreen(5 + off, 6.55);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.restore();
    }

    drawCar(ctx, gx, gy, car, dark) {
      const p = this.isoToScreen(gx, gy, 3);
      const s = this.TILE_W / 88;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(s, s);

      // Soya
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(0, 5, 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Kuzov
      const facingRight = car.axis === 'x' ? car.dir > 0 : car.dir < 0;
      ctx.fillStyle = car.color;
      ctx.beginPath();
      ctx.roundRect(-14, -10, 28, 12, 4);
      ctx.fill();

      // Tom
      ctx.fillStyle = car.roof;
      ctx.beginPath();
      ctx.roundRect(-8, -16, 16, 8, 3);
      ctx.fill();

      // G‘ildiraklar
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-8, 3, 3.2, 0, Math.PI * 2);
      ctx.arc(8, 3, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Fara (chiroq)
      ctx.fillStyle = dark ? '#fef08a' : '#fef9c3';
      ctx.beginPath();
      ctx.arc(facingRight ? 13 : -13, -4, 2.3, 0, Math.PI * 2);
      ctx.fill();
      if (dark) {
        ctx.fillStyle = 'rgba(254,240,138,0.22)';
        ctx.beginPath();
        ctx.moveTo(facingRight ? 13 : -13, -4);
        ctx.lineTo(facingRight ? 38 : -38, -12);
        ctx.lineTo(facingRight ? 38 : -38, 6);
        ctx.closePath();
        ctx.fill();
      }

      if (car.isTaxi) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-4, -19, 8, 3);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-3, -18.5, 6, 2);
      }
      ctx.restore();
    }

    drawBench(ctx, gx, gy, rot, dark) {
      const p = this.isoToScreen(gx, gy);
      const s = this.TILE_W / 88;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(s * rot, s);
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath(); ctx.ellipse(0, 3, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dark ? '#475569' : '#334155';
      ctx.fillRect(-9, -4, 3, 7);
      ctx.fillRect(6, -4, 3, 7);
      ctx.fillStyle = '#b45309';
      ctx.beginPath(); ctx.roundRect(-11, -7, 22, 4, 2); ctx.fill();
      ctx.fillStyle = '#d97706';
      ctx.beginPath(); ctx.roundRect(-11, -12, 22, 4, 2); ctx.fill();
      ctx.restore();
    }

    drawFountain(ctx, gx, gy, dark) {
      const p = this.isoToScreen(gx, gy);
      const s = this.TILE_W / 88;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(s, s);
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath(); ctx.ellipse(0, 5, 32, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dark ? '#475569' : '#cbd5e1';
      ctx.beginPath(); ctx.ellipse(0, 0, 30, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath(); ctx.ellipse(0, -3, 24, 11, 0, 0, Math.PI * 2); ctx.fill();

      const r = (this.time * 13) % 18;
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = Math.max(0, 1 - r / 18);
      ctx.beginPath(); ctx.ellipse(0, -3, 5 + r, (5 + r) * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.fillStyle = dark ? '#64748b' : '#e2e8f0';
      ctx.fillRect(-4, -22, 8, 19);
      for (let i = 0; i < 8; i += 1) {
        const phase = (this.time * 2.8 + i * 0.45) % 1;
        const angle = (i / 8) * Math.PI * 2;
        const dx = Math.cos(angle) * phase * 16;
        const dy = -24 - Math.sin(phase * Math.PI) * 16 + phase * 20;
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath(); ctx.arc(dx, dy, 2.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    drawTree(ctx, gx, gy, scale, dark) {
      const p = this.isoToScreen(gx, gy);
      const s = scale * (this.TILE_W / 88);
      const sway = Math.sin(this.time * 1.7 + gx * 2 + gy) * 1.6;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(s, s);
      ctx.fillStyle = dark ? 'rgba(0,0,0,0.35)' : 'rgba(15,23,42,0.16)';
      ctx.beginPath(); ctx.ellipse(0, 2, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-3.5, -18, 7, 20);
      ctx.fillStyle = dark ? '#047857' : '#15803d';
      ctx.beginPath(); ctx.arc(sway * 0.5, -26, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dark ? '#10b981' : '#22c55e';
      ctx.beginPath(); ctx.arc(sway - 4, -33, 12, 0, Math.PI * 2); ctx.arc(sway + 6, -30, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dark ? '#34d399' : '#4ade80';
      ctx.beginPath(); ctx.arc(sway, -40, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    drawLamp(ctx, gx, gy, dark) {
      const p = this.isoToScreen(gx, gy);
      const s = this.TILE_W / 88;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(s, s);
      ctx.strokeStyle = dark ? '#64748b' : '#334155';
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.stroke();

      if (dark) {
        const glow = ctx.createRadialGradient(0, -35, 2, 0, -35, 34);
        glow.addColorStop(0, 'rgba(253,224,71,0.62)');
        glow.addColorStop(1, 'rgba(253,224,71,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(0, -35, 34, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(0, -35, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    drawDoorBeacon(ctx, env, gx, gy) {
      const p = this.isoToScreen(gx, gy);
      const s = this.TILE_W / 88;
      const pulse = (Math.sin(this.time * 5.2 + env.mapX) + 1) * 0.5;
      const isNear = this.nearbyEnv?.id === env.id;
      const { done, total } = this.getEnvProgress(env.id);
      const allDone = total > 0 && done >= total;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(s, s);

      // Eshik oldidagi yorug‘ gilamcha / kirish halqasi
      ctx.strokeStyle = allDone ? '#10b981' : (env.accentColor || '#f59e0b');
      ctx.lineWidth = isNear ? 3.5 : 2.2;
      ctx.globalAlpha = isNear ? 0.95 : 0.45 + pulse * 0.35;
      ctx.beginPath();
      ctx.ellipse(0, 2, 16 + pulse * 5, 8 + pulse * 2.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = allDone ? 'rgba(16,185,129,0.22)' : 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 13, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Kichik eshik belgisi
      const bob = Math.sin(this.time * 4 + env.mapY) * 2.2;
      ctx.fillStyle = allDone ? '#10b981' : (env.buildingColor || '#f59e0b');
      ctx.beginPath(); ctx.arc(0, -14 + bob, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(allDone ? '✓' : '🚪', 0, -13.5 + bob);
      ctx.restore();
    }

    drawCustomBuilding(ctx, env, dark) {
      const p = this.isoToScreen(env.mapX, env.mapY);
      const s = this.TILE_W / 88;
      const isHover = this.hoveredEnvId === env.id;
      const isNear = this.nearbyEnv?.id === env.id;
      const wHalf = 46;
      const hIso = 23;
      const wallH = 48;

      const baseColor = env.buildingColor || '#10b981';
      const roofColor = env.roofColor || '#059669';
      const accent = env.accentColor || '#34d399';

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(s, s);

      if (isHover || isNear) {
        const pulse = (Math.sin(this.time * 5) + 1) * 0.5;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 3.2;
        ctx.globalAlpha = 0.55 + pulse * 0.35;
        ctx.beginPath();
        ctx.ellipse(0, 8, 60 + pulse * 5, 30 + pulse * 2.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Soya
      ctx.fillStyle = dark ? 'rgba(0,0,0,0.48)' : 'rgba(15,23,42,0.18)';
      ctx.beginPath();
      ctx.ellipse(5, 11, 52, 24, 0, 0, Math.PI * 2);
      ctx.fill();

      // Asosiy devorlar (komiks konturli)
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.28)';
      ctx.lineWidth = 1.6;

      // Chap devor
      ctx.fillStyle = env.id === 'salomatlik'
        ? (dark ? '#1e3a4c' : '#ffffff')
        : (dark ? '#1e293b' : '#f8fafc');
      ctx.beginPath();
      ctx.moveTo(-wHalf, 0);
      ctx.lineTo(0, hIso);
      ctx.lineTo(0, hIso - wallH);
      ctx.lineTo(-wHalf, -wallH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // O‘ng devor
      ctx.fillStyle = env.id === 'salomatlik'
        ? (dark ? '#162d3c' : '#f1f5f9')
        : (dark ? '#162235' : '#e2e8f0');
      ctx.beginPath();
      ctx.moveTo(0, hIso);
      ctx.lineTo(wHalf, 0);
      ctx.lineTo(wHalf, -wallH);
      ctx.lineTo(0, hIso - wallH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pastki rangli belbog‘
      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.moveTo(-wHalf, 0); ctx.lineTo(0, hIso); ctx.lineTo(0, hIso - 10); ctx.lineTo(-wHalf, -10); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = roofColor;
      ctx.beginPath();
      ctx.moveTo(0, hIso); ctx.lineTo(wHalf, 0); ctx.lineTo(wHalf, -10); ctx.lineTo(0, hIso - 10); ctx.closePath();
      ctx.fill();

      // Kirish eshigi
      ctx.fillStyle = dark ? '#fbbf24' : '#1e293b';
      ctx.beginPath();
      ctx.moveTo(14, hIso - 8);
      ctx.lineTo(30, hIso - 16);
      ctx.lineTo(30, hIso - 37);
      ctx.lineTo(14, hIso - 29);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(26, hIso - 22, 1.8, 0, Math.PI * 2); ctx.fill();

      // Deraza (chap)
      ctx.fillStyle = env.id === 'oshxona' ? '#fdba74' : (dark ? '#38bdf8' : '#7dd3fc');
      ctx.beginPath();
      ctx.moveTo(-36, -18);
      ctx.lineTo(-14, -7);
      ctx.lineTo(-14, -24);
      ctx.lineTo(-36, -35);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Har bir bino uchun MAXSUS ME'MORIY DETALLAR
      if (env.id === 'bozor') {
        // Yo‘l-yo‘l soyabon (awning)
        for (let i = 0; i < 4; i += 1) {
          ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#ffffff';
          ctx.beginPath();
          ctx.moveTo(-46 + i * 11.5, -24 + i * 5.75);
          ctx.lineTo(-34.5 + i * 11.5, -18.25 + i * 5.75);
          ctx.lineTo(-34.5 + i * 11.5, -32 + i * 5.75);
          ctx.lineTo(-46 + i * 11.5, -37.75 + i * 5.75);
          ctx.closePath();
          ctx.fill();
        }
        // Meva-sabzavot peshtaxtasi
        ctx.fillStyle = '#b45309';
        ctx.fillRect(-38, -2, 26, 9);
        ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(-32, -4, 3.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(-25, -3, 3.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(-18, -3, 4, 0, Math.PI * 2); ctx.fill();
      } else if (env.id === 'moliya') {
        // Bank ustunlari va yorug‘ ekranli BANKOMAT
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-8, hIso - 44, 4, 36);
        ctx.fillRect(-39, -40, 4, 34);
        // Bankomat (ATM)
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(34, -8, 12, 22);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(36, -5, 8, 7);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(36, 4, 8, 4);
      } else if (env.id === 'oshxona') {
        // Kafe stoli + pech trubasi + bug‘
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-28, -46, 10, 22);
        const puff = (this.time * 18) % 24;
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.globalAlpha = Math.max(0, 1 - puff / 24);
        ctx.beginPath(); ctx.arc(-23 + Math.sin(this.time * 2) * 3, -52 - puff, 5 + puff * 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        // Tashqi kafe stoli
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.ellipse(-30, 8, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#78350f'; ctx.fillRect(-31, 8, 2, 7);
      } else if (env.id === 'tamir') {
        // Oboy rulonlari va narvon
        const rolls = ['#f97316', '#38bdf8', '#a855f7'];
        rolls.forEach((rc, i) => {
          ctx.fillStyle = rc;
          ctx.beginPath(); ctx.roundRect(-42 + i * 7, -6, 6, 16, 2); ctx.fill();
        });
        // Narvon
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(35, 10); ctx.lineTo(41, -18); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(41, 8); ctx.lineTo(47, -20); ctx.stroke();
      } else if (env.id === 'salomatlik') {
        // Katta qizil xoch
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-29, -30, 6, 16);
        ctx.fillRect(-34, -25, 16, 6);
        // Yashil dorixona belgisi
        ctx.fillStyle = '#10b981';
        ctx.fillRect(36, -12, 4, 10);
        ctx.fillRect(33, -9, 10, 4);
      } else if (env.id === 'avto') {
        // Zapravka ustuni + g‘ildiraklar
        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(-46, -10, 10, 22);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(-44, -8, 6, 6);
        // G‘ildirak ustma-ust
        for (let i = 0; i < 3; i += 1) {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.ellipse(39, 9 - i * 4, 7, 3.2, 0, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Tom
      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.moveTo(-wHalf - 5, -wallH + 2);
      ctx.lineTo(0, hIso - wallH + 4);
      ctx.lineTo(0, -wallH - 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = roofColor;
      ctx.beginPath();
      ctx.moveTo(0, hIso - wallH + 4);
      ctx.lineTo(wHalf + 5, -wallH + 2);
      ctx.lineTo(0, -wallH - 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-wHalf - 5, -wallH + 2);
      ctx.lineTo(0, -hIso - wallH - 2);
      ctx.lineTo(wHalf + 5, -wallH + 2);
      ctx.lineTo(0, -wallH - 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tom belgisi
      ctx.font = '23px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(env.icon || '🏠', 0, -wallH - 12);

      ctx.restore();
    }

    drawPlayer(ctx, dark) {
      const p = this.isoToScreen(this.player.x, this.player.y);
      const s = this.TILE_W / 88;
      this.drawCharacterSprite(ctx, p.x, p.y, s, this.player.moving, this.player.walkPhase, this.player.facing, dark);
    }

    drawCharacterSprite(ctx, x, y, s, moving, phase, facing, dark) {
      const snap = this.profileStore.getSnapshot();
      const data = this.getData();
      const av = (data.avatars || []).find((a) => a.id === snap.state.avatarId) || data.avatars?.[0];
      const avColor = av?.color || '#6366f1';
      const avEmoji = av?.emoji || '🧑‍🎓';
      const bounce = moving ? Math.abs(Math.sin(phase)) * 6 : Math.sin(this.time * 2.6) * 1.5;

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);

      ctx.strokeStyle = avColor;
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = 0.7;
      ctx.beginPath(); ctx.ellipse(0, 2, 16, 8, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.fillStyle = dark ? 'rgba(0,0,0,0.48)' : 'rgba(15,23,42,0.24)';
      ctx.beginPath(); ctx.ellipse(0, 2, 12, 6, 0, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = avColor;
      ctx.beginPath(); ctx.roundRect(-10, -24 - bounce, 20, 23, 9); ctx.fill();

      ctx.beginPath(); ctx.arc(0, -32 - bounce, 14.5, 0, Math.PI * 2);
      ctx.fillStyle = dark ? '#0f172a' : '#ffffff'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = avColor; ctx.stroke();

      ctx.save();
      if (facing < 0) ctx.scale(-1, 1);
      ctx.font = '19px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(avEmoji, 0, -31 - bounce);
      ctx.restore();

      const tag = snap.state.name || 'Siz';
      ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
      const tw = ctx.measureText(tag).width + 12;
      ctx.fillStyle = 'rgba(15,23,42,0.84)';
      ctx.beginPath(); ctx.roundRect(-tw / 2, -62 - bounce, tw, 17, 8); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, 0, -53.5 - bounce);
      ctx.restore();
    }

    drawDistrictTag(ctx, env, dark) {
      const p = this.isoToScreen(env.mapX, env.mapY, 88);
      const { done, total } = this.getEnvProgress(env.id);
      const allDone = total > 0 && done >= total;
      const text = `${env.label} · ${done}/${total}${allDone ? ' ✓' : ''}`;

      ctx.save();
      ctx.font = '800 11.5px "Plus Jakarta Sans", sans-serif';
      const tw = ctx.measureText(text).width + 18;
      const tx = p.x - tw / 2;
      const ty = p.y - 10;

      ctx.fillStyle = dark ? 'rgba(15,23,42,0.9)' : 'rgba(255,255,255,0.95)';
      ctx.strokeStyle = allDone ? '#10b981' : (env.buildingColor || '#10b981');
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(tx, ty, tw, 22, 11); ctx.fill(); ctx.stroke();

      ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, p.x, ty + 11.5);
      ctx.restore();
    }

    /* ==================== 6 TA ALOHIDA ICHKI XONA (INTERIOR SCENE) ==================== */
    drawInteriorScene(ctx, env, dark) {
      const w = this.viewW;
      const h = this.viewH;
      const floorY = h * 0.46;

      // Har bir bino uchun devor va pol palitrasi
      const palettes = {
        bozor: { wall: dark ? '#2d241b' : '#fef3c7', wall2: dark ? '#1f1812' : '#fde68a', floorA: dark ? '#3f3226' : '#f5e6d3', floorB: dark ? '#33281e' : '#e8d5bd' },
        moliya: { wall: dark ? '#172036' : '#e0e7ff', wall2: dark ? '#0f172a' : '#c7d2fe', floorA: dark ? '#1e293b' : '#f8fafc', floorB: dark ? '#273449' : '#e2e8f0' },
        oshxona: { wall: dark ? '#2b1e16' : '#ffedd5', wall2: dark ? '#1f150f' : '#fed7aa', floorA: dark ? '#3b2c25' : '#fef2f2', floorB: dark ? '#261c17' : '#d6c3b5' },
        tamir: { wall: dark ? '#242730' : '#f1f5f9', wall2: dark ? '#181b22' : '#e2e8f0', floorA: dark ? '#2c313c' : '#d6d3d1', floorB: dark ? '#232730' : '#c7c2be' },
        salomatlik: { wall: dark ? '#0f2836' : '#ecfeff', wall2: dark ? '#0a1c26' : '#cffafe', floorA: dark ? '#153242' : '#f8fafc', floorB: dark ? '#102735' : '#e0f2fe' },
        avto: { wall: dark ? '#1b2430' : '#e2e8f0', wall2: dark ? '#111827' : '#cbd5e1', floorA: dark ? '#232a35' : '#94a3b8', floorB: dark ? '#1b222b' : '#8594a8' }
      };
      const pal = palettes[env.id] || palettes.bozor;

      // Orqa devor
      const wg = ctx.createLinearGradient(0, 0, 0, floorY);
      wg.addColorStop(0, pal.wall2);
      wg.addColorStop(1, pal.wall);
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, w, floorY);

      // Pol kataklari (perspektiva)
      const cols = 10;
      const rows = 5;
      const rowH = (h - floorY) / rows;
      for (let r = 0; r < rows; r += 1) {
        const y = floorY + r * rowH;
        const colW = w / cols;
        for (let c = 0; c < cols; c += 1) {
          ctx.fillStyle = (r + c) % 2 === 0 ? pal.floorA : pal.floorB;
          ctx.fillRect(c * colW, y, colW + 1, rowH + 1);
        }
      }

      // Plintus
      ctx.fillStyle = env.buildingColor || '#10b981';
      ctx.fillRect(0, floorY - 8, w, 10);

      // Shift chiroqlari
      [w * 0.22, w * 0.5, w * 0.78].forEach((lx) => {
        ctx.fillStyle = 'rgba(254, 249, 195, 0.16)';
        ctx.beginPath();
        ctx.moveTo(lx - 18, 0); ctx.lineTo(lx + 18, 0);
        ctx.lineTo(lx + 90, floorY); ctx.lineTo(lx - 90, floorY);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.roundRect(lx - 26, 6, 52, 8, 4); ctx.fill();
      });

      // Xona ichidagi maxsus komiks buyumlar
      ctx.save();
      if (env.id === 'bozor') {
        // Yo‘l-yo‘l bayroqchalar
        for (let i = 0; i < 12; i += 1) {
          ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#10b981';
          ctx.beginPath();
          ctx.moveTo(i * (w / 12), 18);
          ctx.lineTo((i + 1) * (w / 12), 18);
          ctx.lineTo((i + 0.5) * (w / 12), 42);
          ctx.closePath();
          ctx.fill();
        }
        // Meva peshtaxtalari
        this.drawRoomCrate(ctx, w * 0.12, floorY - 56, 130, 56, ['#ef4444', '#f59e0b', '#22c55e'], 'MEVALAR');
        this.drawRoomCrate(ctx, w * 0.73, floorY - 56, 130, 56, ['#f97316', '#84cc16', '#eab308'], 'SABZAVOT');
      } else if (env.id === 'moliya') {
        // BANKOMAT ekrani (chapda)
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.roundRect(w * 0.12, floorY - 120, 78, 120, 10); ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(w * 0.12 + 10, floorY - 104, 58, 40);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('BANKOMAT', w * 0.12 + 39, floorY - 82);
        // Kurslar tablosi
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.roundRect(w * 0.7, floorY - 126, 150, 62, 8); ctx.fill();
        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 12px monospace';
        ctx.fillText('KASSA · 24/7', w * 0.7 + 75, floorY - 100);
        ctx.fillStyle = '#fbbf24';
        ctx.fillText('FOIZ: +18% / YIL', w * 0.7 + 75, floorY - 80);
      } else if (env.id === 'oshxona') {
        // G‘ishtli pech + olov
        ctx.fillStyle = '#b45309';
        ctx.beginPath(); ctx.roundRect(w * 0.11, floorY - 115, 130, 115, 14); ctx.fill();
        ctx.fillStyle = '#1c1917';
        ctx.beginPath(); ctx.arc(w * 0.11 + 65, floorY - 36, 36, Math.PI, 0); ctx.fill();
        const flame = 12 + Math.sin(this.time * 12) * 4;
        ctx.fillStyle = '#f97316';
        ctx.beginPath(); ctx.arc(w * 0.11 + 65, floorY - 38, flame, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(w * 0.11 + 65, floorY - 35, flame * 0.5, 0, Math.PI * 2); ctx.fill();
        // Kafe stoli
        ctx.fillStyle = '#92400e';
        ctx.beginPath(); ctx.roundRect(w * 0.72, floorY - 26, 110, 12, 5); ctx.fill();
        ctx.fillRect(w * 0.72 + 50, floorY - 14, 10, 32);
        ctx.font = '24px sans-serif';
        ctx.fillText('🍲', w * 0.72 + 34, floorY - 32);
        ctx.fillText('☕', w * 0.72 + 74, floorY - 32);
      } else if (env.id === 'tamir') {
        // Oboy rulonlari javoni
        const rollColors = ['#f97316', '#38bdf8', '#10b981', '#a855f7', '#eab308'];
        rollColors.forEach((rc, i) => {
          ctx.fillStyle = rc;
          ctx.beginPath(); ctx.roundRect(w * 0.11 + i * 24, floorY - 96, 18, 96, 5); ctx.fill();
        });
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('OBOY RULONLARI', w * 0.11 + 58, floorY - 106);
        // Asboblar taxtasi
        ctx.fillStyle = '#334155';
        ctx.beginPath(); ctx.roundRect(w * 0.72, floorY - 115, 130, 74, 8); ctx.fill();
        ctx.font = '26px sans-serif';
        ctx.fillText('🔨 🔧 🪚', w * 0.72 + 65, floorY - 76);
      } else if (env.id === 'salomatlik') {
        // Qizil xoch belgisi
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(w * 0.17, floorY - 115, 22, 66);
        ctx.fillRect(w * 0.17 - 22, floorY - 93, 66, 22);
        // Laboratoriya stoli va ECG monitor
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.roundRect(w * 0.70, floorY - 122, 130, 56, 8); ctx.fill();
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i < 110; i += 2) {
          const px = w * 0.70 + 10 + i;
          const phase = (i + this.time * 48) % 50;
          const py = floorY - 94 + (phase > 20 && phase < 25 ? -16 : phase >= 25 && phase < 29 ? 12 : 0);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.font = '26px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🧪 🔬 💊', w * 0.70 + 65, floorY - 26);
      } else if (env.id === 'avto') {
        // Ko‘targichdagi mashina (ko‘targich)
        ctx.fillStyle = '#eab308';
        ctx.fillRect(w * 0.14, floorY - 108, 12, 126);
        ctx.fillRect(w * 0.14 + 100, floorY - 108, 12, 126);
        ctx.fillStyle = '#334155';
        ctx.fillRect(w * 0.14 - 8, floorY - 58, 128, 8);
        ctx.font = '44px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🚗', w * 0.14 + 56, floorY - 66);
        // G‘ildiraklar minorasi
        for (let i = 0; i < 4; i += 1) {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.roundRect(w * 0.75, floorY - 18 - i * 16, 62, 14, 5); ctx.fill();
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(w * 0.75 + 20, floorY - 13 - i * 16, 22, 4);
        }
      }
      ctx.restore();

      // NPC peshtaxtasi (markazda)
      const counterW = Math.min(340, w * 0.36);
      const counterX = w * 0.5 - counterW / 2;
      const counterY = floorY - 6;

      // NPC personaji (peshtaxta ortida)
      const bob = Math.sin(this.time * 3.2) * 3;
      const npcX = w * 0.5;
      const npcY = floorY - 28 + bob;
      const cachedImg = env.npcImage ? this.npcImageCache.get(env.npcImage) : null;

      ctx.save();
      ctx.fillStyle = env.buildingColor || '#10b981';
      ctx.beginPath(); ctx.roundRect(npcX - 24, npcY - 14, 48, 42, 16); ctx.fill();

      ctx.beginPath(); ctx.arc(npcX, npcY - 38, 30, 0, Math.PI * 2);
      ctx.fillStyle = dark ? '#0f172a' : '#ffffff'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = env.accentColor || '#10b981'; ctx.stroke();

      if (cachedImg && cachedImg.complete && cachedImg.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath(); ctx.arc(npcX, npcY - 38, 27, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(cachedImg, npcX - 27, npcY - 65, 54, 54);
        ctx.restore();
      } else {
        ctx.font = '38px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(env.npcEmoji || '🧑‍💼', npcX, npcY - 36);
      }

      // NPC ustida suhbat belgisi (! yoki ✓)
      const { done, total } = this.getEnvProgress(env.id);
      const allDone = total > 0 && done >= total;
      const qBob = Math.sin(this.time * 5) * 3.5;
      ctx.fillStyle = allDone ? '#10b981' : '#f59e0b';
      ctx.beginPath(); ctx.arc(npcX + 34, npcY - 64 + qBob, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(allDone ? '✓' : '!', npcX + 34, npcY - 63 + qBob);
      ctx.restore();

      // Peshtaxta old qismi
      ctx.save();
      ctx.fillStyle = env.buildingColor || '#10b981';
      ctx.beginPath(); ctx.roundRect(counterX, counterY, counterW, 44, 10); ctx.fill();
      ctx.fillStyle = dark ? '#1e293b' : '#ffffff';
      ctx.fillRect(counterX - 8, counterY - 6, counterW + 16, 12);
      ctx.strokeStyle = 'rgba(15,23,42,0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(counterX - 8, counterY - 6, counterW + 16, 12);

      // Peshtaxtadagi NPC ismi
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 14px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${env.npcName} · ${done}/${total} kvest`, w * 0.5, counterY + 26);
      ctx.restore();

      // Pastki markazda CHIQISH gilamchasi
      ctx.save();
      const ex = w * 0.5;
      const ey = h * 0.90;
      const pulse = (Math.sin(this.time * 4) + 1) * 0.5;
      ctx.fillStyle = `rgba(245, 158, 11, ${0.28 + pulse * 0.25})`;
      ctx.beginPath(); ctx.roundRect(ex - 78, ey - 20, 156, 36, 12); ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = dark ? '#fef3c7' : '#78350f';
      ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🚪 CHIQISH', ex, ey - 2);
      ctx.restore();

      // Ichki xonadagi o‘yinchi
      const px = this.roomPlayer.x * w;
      const py = this.roomPlayer.y * h;
      const pScale = clamp(1.0 + (this.roomPlayer.y - 0.5) * 0.65, 0.95, 1.4);
      this.drawCharacterSprite(ctx, px, py, pScale, this.roomPlayer.moving, this.roomPlayer.walkPhase, this.roomPlayer.facing, dark);
    }

    drawRoomCrate(ctx, x, y, cw, ch, colors, label) {
      ctx.save();
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.roundRect(x, y, cw, ch, 6); ctx.fill();
      colors.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.arc(x + 26 + i * 38, y - 4, 12, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, x + cw / 2, y + ch * 0.55);
      ctx.restore();
    }

    loop(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrame) / 1000));
      this.lastFrame = now;

      if ((this.isVisible || this.isFullscreen) && !document.hidden) {
        this.update(dt);
        this.draw();
      }
      this.rafId = window.requestAnimationFrame((t) => this.loop(t));
    }

    /* ---------------- KOMIKS / VIZUAL NOVELLA DIALOG ---------------- */
    bindDialogEvents() {
      this.el.closeBtn?.addEventListener('click', () => this.closeDialog());
      this.el.modal?.addEventListener('click', (e) => {
        if (e.target === this.el.modal) this.closeDialog();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.el.modal && !this.el.modal.hasAttribute('hidden')) {
          this.closeDialog();
        }
      });

      // Suhbat pufakchasiga bosilsa — jonli yozishni darhol tugatish
      this.el.speechBox?.addEventListener('click', () => {
        if (!this.typingDone) this.finishTypewriter();
      });

      this.el.teachBtn?.addEventListener('click', () => {
        const q = this.currentDialogQuest();
        if (!q || this.profileStore.state.solvedQuests[q.id]) return;
        this.finishTypewriter();
        this.dialogTutorState = {
          questId: q.id,
          fromWrong: false,
          selectedIndex: null,
          visibleSteps: 1
        };
        this.renderDialogTutor(q);
      });

      this.el.revealNextBtn?.addEventListener('click', () => {
        const q = this.currentDialogQuest();
        if (!q || !this.dialogTutorState) return;
        if (this.dialogTutorState.visibleSteps < q.steps.length) {
          this.dialogTutorState.visibleSteps += 1;
          this.renderDialogTutor(q);
        }
      });

      this.el.revealAllBtn?.addEventListener('click', () => {
        const q = this.currentDialogQuest();
        if (!q || !this.dialogTutorState) return;
        this.dialogTutorState.visibleSteps = q.steps.length;
        this.renderDialogTutor(q);
      });

      const nextQuest = () => {
        const qs = this.getQuestsForEnv(this.activeDialogEnv.id);
        const unsolvedIdx = qs.findIndex((q, idx) => idx > this.dialogQuestIndex && !this.profileStore.state.solvedQuests[q.id]);
        if (unsolvedIdx !== -1) {
          this.dialogQuestIndex = unsolvedIdx;
        } else {
          const anyUnsolved = qs.findIndex((q) => !this.profileStore.state.solvedQuests[q.id]);
          this.dialogQuestIndex = anyUnsolved !== -1 ? anyUnsolved : (this.dialogQuestIndex + 1) % qs.length;
        }
        this.dialogTutorState = null;
        this.renderDialogContent();
      };

      this.el.nextFromSuccessBtn?.addEventListener('click', nextQuest);
      this.el.nextFromTutorBtn?.addEventListener('click', nextQuest);
    }

    startTypewriter(scenarioText, questionText) {
      this.stopTypewriter();
      this.typingFullScenario = String(scenarioText || '');
      this.typingFullQuestion = String(questionText || '');
      this.typingDone = false;

      if (this.el.scenario) {
        this.el.scenario.textContent = '';
        this.el.scenario.classList.add('npc-type-cursor');
      }
      if (this.el.question) this.el.question.textContent = '';
      this.el.typeHint?.removeAttribute('hidden');
      this.el.portraitWrap?.classList.add('is-speaking');
      if (this.el.talkingBadge) this.el.talkingBadge.textContent = '🗣 Gapirmoqda...';

      let idx = 0;
      const totalLen = this.typingFullScenario.length + this.typingFullQuestion.length;
      const step = 3; // Silliq va tez o‘qiladigan sur’at

      this.typeTimer = window.setInterval(() => {
        idx += step;
        if (idx <= this.typingFullScenario.length) {
          if (this.el.scenario) this.el.scenario.textContent = this.typingFullScenario.slice(0, idx);
        } else {
          if (this.el.scenario) {
            this.el.scenario.textContent = this.typingFullScenario;
            this.el.scenario.classList.remove('npc-type-cursor');
          }
          const qIdx = idx - this.typingFullScenario.length;
          if (this.el.question) {
            this.el.question.classList.add('npc-type-cursor');
            this.el.question.textContent = this.typingFullQuestion.slice(0, qIdx);
          }
        }
        if (idx >= totalLen) {
          this.finishTypewriter();
        }
      }, 22);
    }

    finishTypewriter() {
      this.stopTypewriter();
      this.typingDone = true;
      if (this.el.scenario) {
        this.el.scenario.textContent = this.typingFullScenario;
        this.el.scenario.classList.remove('npc-type-cursor');
      }
      if (this.el.question) {
        this.el.question.textContent = this.typingFullQuestion;
        this.el.question.classList.remove('npc-type-cursor');
      }
      this.el.typeHint?.setAttribute('hidden', '');
      this.el.portraitWrap?.classList.remove('is-speaking');
      if (this.el.talkingBadge) this.el.talkingBadge.textContent = '💬 Suhbat';
    }

    stopTypewriter() {
      if (this.typeTimer) {
        clearInterval(this.typeTimer);
        this.typeTimer = null;
      }
    }

    currentDialogQuest() {
      if (!this.activeDialogEnv) return null;
      const qs = this.getQuestsForEnv(this.activeDialogEnv.id);
      return qs[this.dialogQuestIndex] || null;
    }

    openDialog(env) {
      this.activeDialogEnv = env;
      this.dialogTutorState = null;
      this.profileStore.markNpcVisited(env.id);

      const qs = this.getQuestsForEnv(env.id);
      const firstUnsolved = qs.findIndex((q) => !this.profileStore.state.solvedQuests[q.id]);
      this.dialogQuestIndex = firstUnsolved !== -1 ? firstUnsolved : 0;

      this.el.modal?.removeAttribute('hidden');
      document.body.classList.add('modal-open');
      this.renderDialogContent();
      this.el.closeBtn?.focus();
    }

    closeDialog() {
      this.stopTypewriter();
      this.el.portraitWrap?.classList.remove('is-speaking');
      this.activeDialogEnv = null;
      this.dialogTutorState = null;
      this.el.modal?.setAttribute('hidden', '');
      if (!document.querySelector('.modal-backdrop:not([hidden])')) {
        document.body.classList.remove('modal-open');
      }
    }

    renderDialogStrip() {
      if (!this.activeDialogEnv || !this.el.strip) return;
      const qs = this.getQuestsForEnv(this.activeDialogEnv.id);
      const solvedMap = this.profileStore.state.solvedQuests;
      const { done, total } = this.getEnvProgress(this.activeDialogEnv.id);
      if (this.el.progress) this.el.progress.textContent = `${done} / ${total} yechilgan`;

      this.el.strip.innerHTML = qs
        .map((q, idx) => {
          const outcome = solvedMap[q.id];
          const cls = [
            'npc-q-pill',
            idx === this.dialogQuestIndex ? 'active' : '',
            outcome?.status === 'correct' ? 'solved-correct' : '',
            outcome?.status === 'learned' ? 'solved-learned' : ''
          ].filter(Boolean).join(' ');
          const mark = outcome?.status === 'correct' ? '✓' : outcome?.status === 'learned' ? '💡' : `${idx + 1}`;
          return `<button type="button" class="${cls}" data-npc-q="${idx}">${mark} ${escapeHtml(q.shortLabel || q.title.slice(0, 12))}</button>`;
        })
        .join('');

      this.el.strip.querySelectorAll('[data-npc-q]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.dialogQuestIndex = Number(btn.dataset.npcQ);
          this.dialogTutorState = null;
          this.renderDialogContent();
        });
      });
    }

    renderDialogContent() {
      const env = this.activeDialogEnv;
      if (!env) return;

      if (this.el.portrait) {
        if (env.npcImage) {
          this.el.portrait.innerHTML = `<img src="${escapeHtml(env.npcImage)}" alt="${escapeHtml(env.npcName)}" />`;
        } else {
          this.el.portrait.textContent = env.npcEmoji || '🧑‍💼';
        }
      }
      if (this.el.district) this.el.district.textContent = `${env.icon} ${env.label}`;
      if (this.el.name) this.el.name.textContent = env.npcName;
      if (this.el.role) this.el.role.textContent = env.npcRole;

      this.renderDialogStrip();

      const q = this.currentDialogQuest();
      if (!q) {
        this.stopTypewriter();
        this.el.questTitle.textContent = 'Bu hududda hozircha savollar yo‘q';
        this.el.scenario.textContent = '';
        this.el.question.textContent = '';
        this.el.optionsGrid.innerHTML = '';
        return;
      }

      const data = this.getData();
      const sub = (data.subjects || []).find((s) => s.questsKey === q.subject);
      this.el.subjectChip.textContent = `${sub?.icon || '📘'} ${sub?.name || q.subject}`;
      this.el.questTitle.textContent = q.title;

      if (q.image) {
        this.el.customImage.src = q.image;
        this.el.customMedia.removeAttribute('hidden');
      } else {
        this.el.customMedia.setAttribute('hidden', '');
      }

      const outcome = this.profileStore.state.solvedQuests[q.id];
      const letters = ['A', 'B', 'C', 'D'];

      this.el.successPanel.setAttribute('hidden', '');
      this.el.tutorPanel.setAttribute('hidden', '');
      this.el.controls.removeAttribute('hidden');
      this.el.teachBtn.disabled = Boolean(outcome);

      if (outcome) {
        this.typingFullScenario = q.scenario;
        this.typingFullQuestion = q.question;
        this.finishTypewriter();
      } else {
        this.startTypewriter(q.scenario, q.question);
      }

      this.el.optionsGrid.innerHTML = '';
      q.options.forEach((optText, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn';
        if (outcome) {
          btn.disabled = true;
          if (idx === q.correctIndex) btn.classList.add('is-correct');
          else if (idx === outcome.selectedIndex) btn.classList.add('is-wrong');
        }
        btn.innerHTML = `
          <span class="option-letter">${letters[idx] || idx + 1}</span>
          <span>${escapeHtml(optText)}</span>
        `;
        btn.addEventListener('click', () => this.handleDialogAnswer(q, idx));
        this.el.optionsGrid.appendChild(btn);
      });

      if (outcome) {
        if (outcome.status === 'correct') {
          this.el.earnedXp.textContent = 'Topilgan!';
          this.el.successMsg.textContent = q.successMessage;
          this.el.funFact.textContent = q.funFact;
          this.el.successPanel.removeAttribute('hidden');
        } else {
          this.dialogTutorState = {
            questId: q.id,
            fromWrong: outcome.selectedIndex !== null,
            selectedIndex: outcome.selectedIndex,
            visibleSteps: q.steps.length
          };
          this.renderDialogTutor(q, true);
        }
      }
    }

    handleDialogAnswer(q, selectedIndex) {
      if (this.profileStore.state.solvedQuests[q.id]) return;
      this.finishTypewriter();

      const isCorrect = selectedIndex === q.correctIndex;
      const buttons = this.el.optionsGrid.querySelectorAll('.option-btn');
      buttons.forEach((btn, idx) => {
        btn.disabled = true;
        if (isCorrect && idx === q.correctIndex) btn.classList.add('is-correct');
        if (!isCorrect && idx === selectedIndex) btn.classList.add('is-wrong');
      });
      this.el.teachBtn.disabled = true;

      if (isCorrect) {
        const res = this.profileStore.recordQuestOutcome(q, 'correct', selectedIndex, 20);
        this.confetti?.burst('normal');
        this.spawnFxBurst(this.el.fxBurst, res.alreadySolved ? 'Barakalla!' : '+20 XP 🪙', true);
        this.spawnFxBurst(this.el.fxLayer, '+20 XP', true);
        this.el.earnedXp.textContent = res.alreadySolved ? 'Takroriy to‘g‘ri!' : '+20 XP';
        this.el.successMsg.textContent = q.successMessage;
        this.el.funFact.textContent = q.funFact;
        this.el.successPanel.removeAttribute('hidden');
        this.renderDialogStrip();
      } else {
        this.profileStore.recordWrongAttempt();
        this.dialogTutorState = {
          questId: q.id,
          fromWrong: true,
          selectedIndex,
          visibleSteps: 1
        };
        this.renderDialogTutor(q, false);
      }
    }

    renderDialogTutor(q, alreadyCompleted = false) {
      const st = this.dialogTutorState;
      if (!st) return;

      this.el.successPanel.setAttribute('hidden', '');
      this.el.teachBtn.disabled = true;
      this.el.optionsGrid.querySelectorAll('.option-btn').forEach((btn, idx) => {
        btn.disabled = true;
        if (st.fromWrong && idx === st.selectedIndex) btn.classList.add('is-wrong');
      });

      this.el.tutorBadge.textContent = st.fromWrong
        ? '💡 Xato qilish — normal! Keling, 3 bosqichda o‘rganamiz'
        : '🎓 3 bosqichli oddiy xalqona tushuntirish';

      const steps = q.steps || [];
      this.el.tutorSteps.innerHTML = steps
        .slice(0, st.visibleSteps)
        .map((s, idx) => `
          <div class="tutor-step-card${idx === steps.length - 1 ? ' is-final' : ''}">
            <span class="tutor-step-num">${idx + 1}</span>
            <div class="tutor-step-content">
              <h5>${escapeHtml(s.title)}</h5>
              <p>${escapeHtml(s.text)}</p>
            </div>
          </div>
        `)
        .join('');

      const doneAll = st.visibleSteps >= steps.length;
      if (doneAll) {
        this.el.revealNextBtn.setAttribute('hidden', '');
        this.el.revealAllBtn.setAttribute('hidden', '');
        this.el.nextFromTutorBtn.removeAttribute('hidden');
        this.el.optionsGrid.querySelectorAll('.option-btn').forEach((btn, idx) => {
          if (idx === q.correctIndex) btn.classList.add('is-correct');
        });
        if (!alreadyCompleted && !this.profileStore.state.solvedQuests[q.id]) {
          this.profileStore.recordQuestOutcome(q, 'learned', st.selectedIndex, 5);
          this.spawnFxBurst(this.el.fxBurst, '+5 XP 💡', false);
          this.spawnFxBurst(this.el.fxLayer, '+5 XP', false);
          this.renderDialogStrip();
        }
      } else {
        this.el.revealNextBtn.removeAttribute('hidden');
        this.el.revealNextBtn.textContent = `${st.visibleSteps + 1}-bosqichni ochish →`;
        this.el.revealAllBtn.removeAttribute('hidden');
        this.el.nextFromTutorBtn.setAttribute('hidden', '');
      }

      this.el.tutorPanel.removeAttribute('hidden');
    }
  }

  window.HayotiyGame = HayotiyTownGame;
})();
