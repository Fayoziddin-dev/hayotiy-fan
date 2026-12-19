/**
 * ==========================================================================
 * HAYOTIY FAN — JONLI RENDER QILINADIGAN LABORATORIYA (lab.js)
 * ==========================================================================
 * 4 ta real vaqtda animatsiyali HTML5 Canvas tajriba xonasi:
 *   a) Elektr va Quvvat stendi (hisoblagich aylanishi va lampa yorqinligi)
 *   b) Kimyo reaksiya kolbasi (suyuqlik rangi, pufakchalar va harorat)
 *   c) Geometriya 3D-maketi (xona o‘lchami jonli kengayib-torayishi)
 *   d) Moliya va Foiz grafigi (yillar davomida sarmoya o‘sishi animatsiyasi)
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

  function formatSum(num) {
    if (!Number.isFinite(num)) return '0';
    return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function formatNum(num, decimals = 1) {
    if (!Number.isFinite(num)) return '0';
    return String(Number(num.toFixed(decimals))).replace('.', ',');
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function phToRgb(ph) {
    const stops = [
      { p: 1, r: 239, g: 68, b: 68 },   // kuchli kislota - qizil
      { p: 4, r: 249, g: 115, b: 22 }, // kislota - to‘q sariq
      { p: 6, r: 234, g: 179, b: 8 },  // kuchsiz kislota - sariq
      { p: 7, r: 16, g: 185, b: 129 }, // neytral - zumrad
      { p: 9, r: 6, g: 182, b: 212 },  // kuchsiz ishqor - havorang
      { p: 11, r: 59, g: 130, b: 246 },// ishqor - ko‘k
      { p: 14, r: 139, g: 92, b: 246 } // kuchli ishqor - binafsha
    ];
    for (let i = 0; i < stops.length - 1; i += 1) {
      if (ph >= stops[i].p && ph <= stops[i + 1].p) {
        const t = (ph - stops[i].p) / (stops[i + 1].p - stops[i].p);
        return {
          r: Math.round(lerp(stops[i].r, stops[i + 1].r, t)),
          g: Math.round(lerp(stops[i].g, stops[i + 1].g, t)),
          b: Math.round(lerp(stops[i].b, stops[i + 1].b, t))
        };
      }
    }
    return { r: 16, g: 185, b: 129 };
  }

  class LiveLabModule {
    constructor(profileStore) {
      this.profileStore = profileStore;
      this.activeLab = 'electric';
      this.tabs = document.querySelectorAll('[data-lab]');
      this.panels = {
        electric: document.getElementById('labPanelElectric'),
        chemistry: document.getElementById('labPanelChemistry'),
        geometry: document.getElementById('labPanelGeometry'),
        finance: document.getElementById('labPanelFinance')
      };
      this.dots = {
        electric: document.getElementById('labDotElectric'),
        chemistry: document.getElementById('labDotChemistry'),
        geometry: document.getElementById('labDotGeometry'),
        finance: document.getElementById('labDotFinance')
      };

      this.canvases = {
        electric: document.getElementById('labElectricCanvas'),
        chemistry: document.getElementById('labChemistryCanvas'),
        geometry: document.getElementById('labGeometryCanvas'),
        finance: document.getElementById('labFinanceCanvas')
      };

      // Lab 1: Elektr
      this.elec = {
        watts: 1200,
        hours: 5,
        days: 30,
        tariff: 600,
        label: 'Konditsioner',
        angle: 0,
        pulse: 0
      };

      // Lab 2: Kimyo
      this.chem = {
        ph: 4,
        intensity: 72,
        temp: 58,
        label: 'Limon + Soda',
        bubbles: [],
        steams: []
      };
      for (let i = 0; i < 45; i += 1) {
        this.chem.bubbles.push({
          x: Math.random() * 2 - 1,
          y: Math.random(),
          r: 2 + Math.random() * 5,
          v: 0.25 + Math.random() * 0.65
        });
      }
      for (let i = 0; i < 18; i += 1) {
        this.chem.steams.push({
          x: (Math.random() - 0.5) * 40,
          y: Math.random() * 70,
          r: 6 + Math.random() * 10,
          v: 18 + Math.random() * 26
        });
      }

      // Lab 3: Geometriya 3D (smoothly interpolated dimensions)
      this.geo = {
        mode: 'wallpaper',
        targetLen: 4,
        targetWid: 3,
        targetHei: 2.7,
        targetRot: 35,
        len: 4,
        wid: 3,
        hei: 2.7,
        rot: 35
      };

      // Lab 4: Moliya va foiz
      this.fin = {
        start: 5000000,
        monthly: 500000,
        rate: 18,
        years: 10,
        infl: 10,
        animProgress: 0,
        series: []
      };

      this.time = 0;
      this.lastFrame = performance.now();
      this.isVisible = true;

      if (!this.tabs.length) return;

      this.bindTabs();
      this.bindElectric();
      this.bindChemistry();
      this.bindGeometry();
      this.bindFinance();
      this.bindVisibility();

      this.profileStore.subscribe((snap) => {
        Object.entries(this.dots).forEach(([key, dot]) => {
          if (!dot) return;
          if (snap.state.simUsed[key]) dot.removeAttribute('hidden');
          else dot.setAttribute('hidden', '');
        });
      });

      this.loop(performance.now());
    }

    isDark() {
      return document.documentElement.getAttribute('data-theme') === 'dark';
    }

    bindVisibility() {
      const section = document.getElementById('labs');
      if (section && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver(
          (entries) => {
            this.isVisible = entries[0]?.isIntersecting ?? true;
          },
          { threshold: 0.05 }
        );
        io.observe(section);
      }
    }

    bindTabs() {
      this.tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          const target = tab.dataset.lab;
          this.activeLab = target;
          this.tabs.forEach((t) => {
            const act = t === tab;
            t.classList.toggle('active', act);
            t.setAttribute('aria-selected', String(act));
          });
          Object.entries(this.panels).forEach(([key, panel]) => {
            if (!panel) return;
            if (key === target) panel.removeAttribute('hidden');
            else panel.setAttribute('hidden', '');
          });
          if (target === 'finance') this.fin.animProgress = 0;
        });
      });
    }

    renderStepsHtml(steps) {
      return `
        <div class="sim-steps-box">
          ${steps.map((s, i) => `
            <div class="sim-step-item">
              <span class="sim-step-num">${i + 1}</span>
              <p><strong>${escapeHtml(s.title)}:</strong> ${escapeHtml(s.text)}</p>
            </div>
          `).join('')}
        </div>
      `;
    }

    /* ---------------- A) ELEKTR VA QUVVAT STENDI ---------------- */
    bindElectric() {
      const inputs = ['labElecWatts', 'labElecHours', 'labElecDays', 'labElecTariff'];
      inputs.forEach((id) => {
        document.getElementById(id)?.addEventListener('input', () => this.updateElectric(true));
      });
      document.querySelectorAll('[data-lab-elec-preset]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const [w, h, label] = chip.dataset.labElecPreset.split(',');
          document.getElementById('labElecWatts').value = w;
          document.getElementById('labElecHours').value = h;
          this.elec.label = label;
          this.updateElectric(true);
        });
      });
      this.updateElectric(false);
    }

    updateElectric(used) {
      const watts = Math.max(1, Number(document.getElementById('labElecWatts')?.value) || 1200);
      const hours = Math.max(0.5, Number(document.getElementById('labElecHours')?.value) || 5);
      const days = Math.max(1, Math.min(31, Number(document.getElementById('labElecDays')?.value) || 30));
      const tariff = Math.max(1, Number(document.getElementById('labElecTariff')?.value) || 600);

      this.elec.watts = watts;
      this.elec.hours = hours;
      this.elec.days = days;
      this.elec.tariff = tariff;

      const wEl = document.getElementById('labElecWattsVal');
      const hEl = document.getElementById('labElecHoursVal');
      if (wEl) wEl.textContent = `${watts} W`;
      if (hEl) hEl.textContent = `${hours} soat`;

      const kw = watts / 1000;
      const monthlyKwh = kw * hours * days;
      const monthlyCost = monthlyKwh * tariff;
      const save1h = kw * days * tariff;

      const out = document.getElementById('labElectricOutput');
      if (out) {
        out.innerHTML = `
          <div class="sim-kpi-grid">
            <div class="sim-kpi highlight">
              <span>Oylik sarf</span>
              <strong>${formatNum(monthlyKwh, 1)} kVt·s</strong>
            </div>
            <div class="sim-kpi warn">
              <span>Oylik xarajat</span>
              <strong>${formatSum(monthlyCost)} so‘m</strong>
            </div>
            <div class="sim-kpi">
              <span>1 soat kam → tejam</span>
              <strong>${formatSum(save1h)} so‘m</strong>
            </div>
          </div>
          ${this.renderStepsHtml([
            { title: 'Kilovattga o‘giramiz', text: `${watts} W ÷ 1000 = ${formatNum(kw, 3)} kVt.` },
            { title: 'Oylik energiya', text: `${formatNum(kw, 3)} × ${hours} soat × ${days} kun = ${formatNum(monthlyKwh, 1)} kVt·s.` },
            { title: 'Xarajat', text: `Yiliga ${formatSum(monthlyCost * 12)} so‘m. LED va tejamkor texnika o‘zini tez oqlaydi!` }
          ])}
        `;
      }
      if (used) this.profileStore.markSimulatorUsed('electric');
    }

    drawElectric(dt) {
      const canvas = this.canvases.electric;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      const dark = this.isDark();

      // Hisoblagich aylanish tezligi quvvatga proporsional
      const spinSpeed = 0.6 + (this.elec.watts / 3000) * 14;
      this.elec.angle += spinSpeed * dt;
      this.elec.pulse += (1.2 + (this.elec.watts / 3000) * 5) * dt;

      // Fon
      ctx.fillStyle = dark ? '#0b1426' : '#f1f5f9';
      ctx.fillRect(0, 0, w, h);

      // Nozik panjara
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.05)';
      for (let x = 0; x < w; x += 28) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += 28) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // Elektr kabeli + energiya impulslari
      ctx.strokeStyle = dark ? '#334155' : '#94a3b8';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(235, 170);
      ctx.bezierCurveTo(295, 170, 315, 210, 385, 210);
      ctx.stroke();

      for (let i = 0; i < 4; i += 1) {
        const t = (this.elec.pulse * 0.25 + i * 0.25) % 1;
        const px = lerp(235, 385, t);
        const py = 170 + Math.pow(t, 1.4) * 40;
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Elektr hisoblagich korpusi
      ctx.fillStyle = dark ? '#1e293b' : '#ffffff';
      ctx.strokeStyle = dark ? '#475569' : '#cbd5e1';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(42, 46, 200, 228, 18);
      ctx.fill();
      ctx.stroke();

      // Raqamli ekran
      const monthlyKwh = (this.elec.watts / 1000) * this.elec.hours * this.elec.days;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(62, 70, 160, 52, 8);
      ctx.fill();
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 24px ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(monthlyKwh.toFixed(1), 192, 104);
      ctx.font = 'bold 11px sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('kVt·s', 216, 114);

      // Aylanadigan disk
      const mx = 142;
      const my = 190;
      ctx.fillStyle = dark ? '#0f172a' : '#e2e8f0';
      ctx.beginPath();
      ctx.arc(mx, my, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Disk chiziqlari
      for (let i = 0; i < 6; i += 1) {
        const a = this.elec.angle + (i * Math.PI) / 3;
        ctx.strokeStyle = i === 0 ? '#ef4444' : (dark ? '#64748b' : '#94a3b8');
        ctx.lineWidth = i === 0 ? 4 : 2;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx + Math.cos(a) * 38, my + Math.sin(a) * 38);
        ctx.stroke();
      }
      ctx.fillStyle = dark ? '#cbd5e1' : '#334155';
      ctx.beginPath();
      ctx.arc(mx, my, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = dark ? '#94a3b8' : '#475569';
      ctx.fillText(`${this.elec.watts} W yuklama`, mx, 256);

      // Lampa yorqinligi (LED yoki issiq lampa)
      const lx = 415;
      const ly = 135;
      const brightness = Math.min(1, 0.18 + Math.pow(this.elec.watts / 2200, 0.6) * 0.82);
      const isLed = this.elec.watts <= 30;
      const bulbRgb = isLed ? '224,242,254' : '251,191,36';

      // Nur halosi
      const haloR = 55 + brightness * 95 + Math.sin(this.time * 6) * 4;
      const halo = ctx.createRadialGradient(lx, ly, 10, lx, ly, haloR);
      halo.addColorStop(0, `rgba(${bulbRgb}, ${0.85 * brightness})`);
      halo.addColorStop(0.5, `rgba(${bulbRgb}, ${0.28 * brightness})`);
      halo.addColorStop(1, `rgba(${bulbRgb}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx, ly, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Nurlar
      ctx.save();
      ctx.translate(lx, ly);
      ctx.strokeStyle = `rgba(${bulbRgb}, ${0.55 * brightness})`;
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI) / 4 + this.time * 0.2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 52, Math.sin(a) * 52);
        ctx.lineTo(Math.cos(a) * (62 + brightness * 24), Math.sin(a) * (62 + brightness * 24));
        ctx.stroke();
      }
      ctx.restore();

      // Lampa shishasi
      ctx.fillStyle = `rgba(${bulbRgb}, ${0.35 + brightness * 0.65})`;
      ctx.strokeStyle = dark ? '#cbd5e1' : '#64748b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(lx, ly, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Lampa filament
      ctx.strokeStyle = isLed ? '#0ea5e9' : '#d97706';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx - 10, ly + 30);
      ctx.lineTo(lx - 10, ly + 2);
      ctx.lineTo(lx - 4, ly - 8);
      ctx.lineTo(lx + 4, ly + 2);
      ctx.lineTo(lx + 10, ly - 8);
      ctx.lineTo(lx + 10, ly + 30);
      ctx.stroke();

      // Patron
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(lx - 20, ly + 38, 40, 38, 6);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(lx - 20, ly + 48, 40, 5);
      ctx.fillRect(lx - 20, ly + 60, 40, 5);

      ctx.fillStyle = dark ? '#f1f5f9' : '#0f172a';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isLed ? 'Tejamkor LED rejimi ✨' : `${this.elec.label} (${Math.round(brightness * 100)}% yorqin)`, lx, 256);
    }

    /* ---------------- B) KIMYO REAKSIYA KOLBASI ---------------- */
    bindChemistry() {
      ['labChemPh', 'labChemIntensity', 'labChemTemp'].forEach((id) => {
        document.getElementById(id)?.addEventListener('input', () => this.updateChemistry(true));
      });
      document.querySelectorAll('[data-lab-chem-preset]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const [ph, inten, temp, label] = chip.dataset.labChemPreset.split(',');
          document.getElementById('labChemPh').value = ph;
          document.getElementById('labChemIntensity').value = inten;
          document.getElementById('labChemTemp').value = temp;
          this.chem.label = label;
          this.updateChemistry(true);
        });
      });
      this.updateChemistry(false);
    }

    updateChemistry(used) {
      const ph = Number(document.getElementById('labChemPh')?.value) || 7;
      const intensity = Number(document.getElementById('labChemIntensity')?.value) || 0;
      const temp = Number(document.getElementById('labChemTemp')?.value) || 20;

      this.chem.ph = ph;
      this.chem.intensity = intensity;
      this.chem.temp = temp;

      const phKind = ph < 6.5 ? 'Kislotali' : ph > 7.5 ? 'Ishqoriy' : 'Neytral';
      const phEl = document.getElementById('labChemPhVal');
      const intEl = document.getElementById('labChemIntVal');
      const tEl = document.getElementById('labChemTempVal');
      if (phEl) phEl.textContent = `${ph.toFixed(1)} (${phKind})`;
      if (intEl) intEl.textContent = `${intensity}%`;
      if (tEl) tEl.textContent = `${temp} °C`;

      const isDanger = ph <= 2.5 && intensity >= 85;
      const out = document.getElementById('labChemOutput');
      if (out) {
        out.innerHTML = `
          ${isDanger ? '<div class="winner-banner" style="background:var(--danger-soft); color:var(--danger); border-color:var(--danger);">⚠️ XAVFLI! Xlor + kislota aralashmasi zaharli gaz chiqaradi!</div>' : ''}
          <div class="sim-kpi-grid">
            <div class="sim-kpi highlight">
              <span>pH muhiti</span>
              <strong>${ph.toFixed(1)} · ${phKind}</strong>
            </div>
            <div class="sim-kpi">
              <span>Reaksiya kuchi</span>
              <strong>${intensity}%</strong>
            </div>
            <div class="sim-kpi ${temp >= 70 ? 'warn' : ''}">
              <span>Harorat</span>
              <strong>${temp} °C</strong>
            </div>
          </div>
          ${this.renderStepsHtml([
            { title: 'Indikator rangi', text: ph < 6.5 ? 'Kislota — qizil/to‘q sariq rang (sirka, limon).' : ph > 7.5 ? 'Ishqor — ko‘k/binafsha rang (soda, sovun).' : 'Neytral — zumrad yashil (ichimlik suvi).' },
            { title: 'Pufakchalar siri', text: 'Reaksiya jadalligi va harorat oshganda gaz molekulalari tezroq ajralib chiqadi.' },
            { title: 'Xavfsizlik qoidasi', text: 'Uyda xlorli vositalarni sirka yoki boshqa kimyoviy suyuqliklar bilan aslo aralashtirmang!' }
          ])}
        `;
      }
      if (used) this.profileStore.markSimulatorUsed('chemistry');
    }

    drawChemistry(dt) {
      const canvas = this.canvases.chemistry;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      const dark = this.isDark();

      ctx.fillStyle = dark ? '#0b1426' : '#f8fafc';
      ctx.fillRect(0, 0, w, h);

      // Stol usti
      ctx.fillStyle = dark ? '#1e293b' : '#e2e8f0';
      ctx.fillRect(0, 266, w, 54);

      const cx = 250;
      const flaskBottom = 264;
      const rgb = phToRgb(this.chem.ph);
      const liqColor = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.85)`;
      const liqLight = `rgba(${Math.min(255, rgb.r + 45)}, ${Math.min(255, rgb.g + 45)}, ${Math.min(255, rgb.b + 45)}, 0.9)`;

      // Gorelka alangasi (harorat > 30°C)
      if (this.chem.temp > 30) {
        const flameSize = 10 + ((this.chem.temp - 30) / 70) * 26;
        const flick = Math.sin(this.time * 18) * 3;
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(cx - 18, flaskBottom + 28);
        ctx.quadraticCurveTo(cx, flaskBottom + 28 - flameSize - flick, cx + 18, flaskBottom + 28);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(cx - 9, flaskBottom + 28);
        ctx.quadraticCurveTo(cx, flaskBottom + 28 - flameSize * 0.6 + flick * 0.5, cx + 9, flaskBottom + 28);
        ctx.fill();
      }

      // Kolba ichidagi bug‘ (harorat > 55°C)
      if (this.chem.temp > 55) {
        const steamAlpha = Math.min(0.65, (this.chem.temp - 55) / 55);
        for (const s of this.chem.steams) {
          s.y += s.v * dt * (1 + this.chem.temp / 100);
          if (s.y > 75) { s.y = 0; s.x = (Math.random() - 0.5) * 26; }
          ctx.fillStyle = dark
            ? `rgba(226,232,240,${steamAlpha * (1 - s.y / 75)})`
            : `rgba(148,163,184,${steamAlpha * (1 - s.y / 75)})`;
          ctx.beginPath();
          ctx.arc(cx + s.x + Math.sin(this.time * 2 + s.r) * 4, 82 - s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Kolba konturi (clip path)
      const defineFlaskPath = () => {
        ctx.beginPath();
        ctx.moveTo(cx - 26, 78);
        ctx.lineTo(cx - 26, 134);
        ctx.lineTo(cx - 96, flaskBottom - 16);
        ctx.quadraticCurveTo(cx - 104, flaskBottom, cx - 80, flaskBottom);
        ctx.lineTo(cx + 80, flaskBottom);
        ctx.quadraticCurveTo(cx + 104, flaskBottom, cx + 96, flaskBottom - 16);
        ctx.lineTo(cx + 26, 134);
        ctx.lineTo(cx + 26, 78);
        ctx.closePath();
      };

      // Suyuqlik + chayqalish animatsiyasi
      ctx.save();
      defineFlaskPath();
      ctx.clip();

      const levelY = 178 - Math.sin(this.time * 2.2) * 3;
      const grad = ctx.createLinearGradient(0, levelY, 0, flaskBottom);
      grad.addColorStop(0, liqLight);
      grad.addColorStop(1, liqColor);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx - 120, levelY);
      for (let x = -120; x <= 120; x += 15) {
        const wave = Math.sin(this.time * (2.5 + this.chem.intensity / 35) + x * 0.05) * (2 + this.chem.intensity / 30);
        ctx.lineTo(cx + x, levelY + wave);
      }
      ctx.lineTo(cx + 120, flaskBottom + 10);
      ctx.lineTo(cx - 120, flaskBottom + 10);
      ctx.closePath();
      ctx.fill();

      // Pufakchalar
      const activeCount = Math.round((this.chem.intensity / 100) * this.chem.bubbles.length);
      for (let i = 0; i < activeCount; i += 1) {
        const b = this.chem.bubbles[i];
        const speedBoost = 0.5 + this.chem.intensity / 75 + this.chem.temp / 95;
        b.y += b.v * speedBoost * dt;
        if (b.y > 1) {
          b.y = 0;
          b.x = (Math.random() * 2 - 1) * 0.85;
        }
        const by = lerp(flaskBottom - 6, levelY + 4, b.y);
        const halfSpread = lerp(78, 30, b.y);
        const bx = cx + b.x * halfSpread + Math.sin(this.time * 5 + i) * 2.5;
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.arc(bx, by, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Shisha devor yaltirashi va chegarasi
      ctx.save();
      defineFlaskPath();
      ctx.strokeStyle = dark ? '#cbd5e1' : '#64748b';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx - 18, 92);
      ctx.lineTo(cx - 18, 134);
      ctx.lineTo(cx - 72, 240);
      ctx.stroke();
      ctx.restore();

      // Bo‘yin halqasi
      ctx.strokeStyle = dark ? '#e2e8f0' : '#475569';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx - 32, 78);
      ctx.lineTo(cx + 32, 78);
      ctx.stroke();

      // Termometr (o‘ngda)
      const tx = 440;
      ctx.fillStyle = dark ? '#1e293b' : '#ffffff';
      ctx.strokeStyle = dark ? '#64748b' : '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(tx - 12, 58, 24, 170, 12);
      ctx.fill();
      ctx.stroke();

      const tPct = this.chem.temp / 100;
      const mercH = Math.max(12, tPct * 140);
      ctx.fillStyle = this.chem.temp > 70 ? '#ef4444' : this.chem.temp > 40 ? '#f59e0b' : '#06b6d4';
      ctx.fillRect(tx - 5, 218 - mercH, 10, mercH);
      ctx.beginPath();
      ctx.arc(tx, 232, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${this.chem.temp}°C`, tx, 276);

      // Reaksiya yorlig‘i
      ctx.textAlign = 'left';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillStyle = dark ? '#f1f5f9' : '#0f172a';
      ctx.fillText(this.chem.label, 28, 38);
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = `rgb(${rgb.r},${rgb.g},${rgb.b})`;
      ctx.fillText(`pH ${this.chem.ph.toFixed(1)}`, 28, 58);
    }

    /* ---------------- C) GEOMETRIYA 3D-MAKETI ---------------- */
    bindGeometry() {
      document.querySelectorAll('[data-lab-geo-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.geo.mode = btn.dataset.labGeoMode;
          document.querySelectorAll('[data-lab-geo-mode]').forEach((b) => b.classList.toggle('active', b === btn));
          this.updateGeometry(true);
        });
      });

      ['labGeoLen', 'labGeoWid', 'labGeoHei', 'labGeoRot'].forEach((id) => {
        document.getElementById(id)?.addEventListener('input', () => this.updateGeometry(true));
      });

      document.querySelectorAll('[data-lab-geo-preset]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const [l, w, h] = chip.dataset.labGeoPreset.split(',');
          document.getElementById('labGeoLen').value = l;
          document.getElementById('labGeoWid').value = w;
          document.getElementById('labGeoHei').value = h;
          this.updateGeometry(true);
        });
      });
      this.updateGeometry(false);
    }

    updateGeometry(used) {
      const l = Number(document.getElementById('labGeoLen')?.value) || 4;
      const w = Number(document.getElementById('labGeoWid')?.value) || 3;
      const h = Number(document.getElementById('labGeoHei')?.value) || 2.7;
      const rot = Number(document.getElementById('labGeoRot')?.value) || 35;

      this.geo.targetLen = l;
      this.geo.targetWid = w;
      this.geo.targetHei = h;
      this.geo.targetRot = rot;

      document.getElementById('labGeoLenVal').textContent = `${l.toFixed(1)} m`;
      document.getElementById('labGeoWidVal').textContent = `${w.toFixed(1)} m`;
      document.getElementById('labGeoHeiVal').textContent = `${h.toFixed(1)} m`;
      document.getElementById('labGeoRotVal').textContent = `${rot}°`;

      const floorArea = l * w;
      const wallArea = 2 * (l + w) * h;
      const volume = floorArea * h;
      const rolls = Math.ceil((wallArea * 1.1) / 5.3);
      const tiles = Math.ceil((floorArea * 1.1) / (0.4 * 0.4));

      const out = document.getElementById('labGeoOutput');
      if (out) {
        out.innerHTML = `
          <div class="sim-kpi-grid">
            <div class="sim-kpi highlight">
              <span>${this.geo.mode === 'wallpaper' ? 'Devorlar (+10%)' : 'Pol yuzasi (+10%)'}</span>
              <strong>${formatNum((this.geo.mode === 'wallpaper' ? wallArea : floorArea) * 1.1, 1)} m²</strong>
            </div>
            <div class="sim-kpi warn">
              <span>${this.geo.mode === 'wallpaper' ? 'Oboy ruloni' : 'Kafel (40×40 sm)'}</span>
              <strong>${this.geo.mode === 'wallpaper' ? `${rolls} ta` : `${tiles} dona`}</strong>
            </div>
            <div class="sim-kpi">
              <span>Xona hajmi</span>
              <strong>${formatNum(volume, 1)} m³</strong>
            </div>
          </div>
          ${this.renderStepsHtml([
            { title: 'Pol maydoni', text: `${formatNum(l, 1)} × ${formatNum(w, 1)} = ${formatNum(floorArea, 1)} m².` },
            { title: 'Devor yuzasi', text: `Perimetr 2×(${formatNum(l, 1)}+${formatNum(w, 1)}) × ${formatNum(h, 1)} m = ${formatNum(wallArea, 1)} m².` },
            { title: 'Usta qoidasi (+10%)', text: this.geo.mode === 'wallpaper' ? `Kesish qoldig‘i bilan ${rolls} ta rulon (5.3 m²/rulon) oling.` : `Sinish/kesish zaxirasi bilan ${tiles} dona kafel yetarli.` }
          ])}
        `;
      }
      if (used) this.profileStore.markSimulatorUsed('geometry');
    }

    drawGeometry(dt) {
      const canvas = this.canvases.geometry;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      const dark = this.isDark();

      // Silliq o‘lcham o‘zgarishi
      const k = Math.min(1, dt * 8);
      this.geo.len = lerp(this.geo.len, this.geo.targetLen, k);
      this.geo.wid = lerp(this.geo.wid, this.geo.targetWid, k);
      this.geo.hei = lerp(this.geo.hei, this.geo.targetHei, k);
      this.geo.rot = lerp(this.geo.rot, this.geo.targetRot, k);

      ctx.fillStyle = dark ? '#0b1426' : '#f1f5f9';
      ctx.fillRect(0, 0, w, h);

      const rad = (this.geo.rot * Math.PI) / 180;
      const scale = 26;
      const cx = w / 2;
      const cy = 228;

      const proj = (x, y, z) => {
        const px = cx + (x * Math.cos(rad) - y * Math.sin(rad)) * scale;
        const py = cy + (x * Math.sin(rad) + y * Math.cos(rad)) * scale * 0.48 - z * scale * 0.85;
        return { x: px, y: py };
      };

      const hl = this.geo.len / 2;
      const hw = this.geo.wid / 2;
      const ht = this.geo.hei;

      const b00 = proj(-hl, -hw, 0);
      const b10 = proj(hl, -hw, 0);
      const b11 = proj(hl, hw, 0);
      const b01 = proj(-hl, hw, 0);
      const t00 = proj(-hl, -hw, ht);
      const t10 = proj(hl, -hw, ht);
      const t01 = proj(-hl, hw, ht);

      // Pol
      ctx.fillStyle = dark ? '#1e3a34' : '#d1fae5';
      ctx.beginPath();
      ctx.moveTo(b00.x, b00.y);
      ctx.lineTo(b10.x, b10.y);
      ctx.lineTo(b11.x, b11.y);
      ctx.lineTo(b01.x, b01.y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Kafel panjarasi
      const step = this.geo.mode === 'tile' ? 0.5 : 1;
      ctx.strokeStyle = this.geo.mode === 'tile' ? 'rgba(16,185,129,0.55)' : 'rgba(16,185,129,0.22)';
      ctx.lineWidth = 1;
      for (let x = -hl; x <= hl + 0.01; x += step) {
        const p1 = proj(x, -hw, 0);
        const p2 = proj(x, hw, 0);
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      }
      for (let y = -hw; y <= hw + 0.01; y += step) {
        const p1 = proj(-hl, y, 0);
        const p2 = proj(hl, y, 0);
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      }

      // Orqa-chap devor
      ctx.fillStyle = dark ? '#1e293b' : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(b00.x, b00.y);
      ctx.lineTo(b01.x, b01.y);
      ctx.lineTo(t01.x, t01.y);
      ctx.lineTo(t00.x, t00.y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Orqa-o‘ng devor
      ctx.fillStyle = dark ? '#162235' : '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(b00.x, b00.y);
      ctx.lineTo(b10.x, b10.y);
      ctx.lineTo(t10.x, t10.y);
      ctx.lineTo(t00.x, t00.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Oboy yo‘llari
      if (this.geo.mode === 'wallpaper') {
        ctx.strokeStyle = 'rgba(99,102,241,0.32)';
        ctx.lineWidth = 1.2;
        for (let y = -hw + 0.5; y < hw; y += 0.5) {
          const a = proj(-hl, y, 0);
          const b = proj(-hl, y, ht);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
        for (let x = -hl + 0.5; x < hl; x += 0.5) {
          const a = proj(x, -hw, 0);
          const b = proj(x, -hw, ht);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }

      // Deraza (o‘ng devorda)
      const w1 = proj(-hl * 0.35, -hw, ht * 0.35);
      const w2 = proj(hl * 0.35, -hw, ht * 0.35);
      const w3 = proj(hl * 0.35, -hw, ht * 0.78);
      const w4 = proj(-hl * 0.35, -hw, ht * 0.78);
      ctx.fillStyle = dark ? 'rgba(56,189,248,0.45)' : 'rgba(125,211,252,0.85)';
      ctx.beginPath();
      ctx.moveTo(w1.x, w1.y); ctx.lineTo(w2.x, w2.y); ctx.lineTo(w3.x, w3.y); ctx.lineTo(w4.x, w4.y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // O‘lcham yorliqlari
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
      ctx.fillText(`Uzunlik: ${this.geo.len.toFixed(1)} m`, (b01.x + b11.x) / 2, (b01.y + b11.y) / 2 + 18);
      ctx.fillText(`Eni: ${this.geo.wid.toFixed(1)} m`, (b10.x + b11.x) / 2 + 28, (b10.y + b11.y) / 2 + 14);
      ctx.fillText(`H: ${this.geo.hei.toFixed(1)} m`, t00.x, t00.y - 12);
    }

    /* ---------------- D) MOLIYA VA FOIZ GRAFIGI ---------------- */
    bindFinance() {
      ['labFinStart', 'labFinMonthly', 'labFinRate', 'labFinYears', 'labFinInfl'].forEach((id) => {
        document.getElementById(id)?.addEventListener('input', () => this.updateFinance(true, true));
      });
      document.querySelectorAll('[data-lab-fin-preset]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const [s, m, r, y, inf] = chip.dataset.labFinPreset.split(',');
          document.getElementById('labFinStart').value = s;
          document.getElementById('labFinMonthly').value = m;
          document.getElementById('labFinRate').value = r;
          document.getElementById('labFinYears').value = y;
          document.getElementById('labFinInfl').value = inf;
          this.updateFinance(true, true);
        });
      });
      document.getElementById('labFinReplayBtn')?.addEventListener('click', () => {
        this.fin.animProgress = 0;
      });
      this.updateFinance(false, true);
    }

    updateFinance(used, replay) {
      const start = Math.max(0, Number(document.getElementById('labFinStart')?.value) || 0);
      const monthly = Math.max(0, Number(document.getElementById('labFinMonthly')?.value) || 0);
      const rate = Math.max(0, Number(document.getElementById('labFinRate')?.value) || 0);
      const years = Math.max(2, Math.min(30, Number(document.getElementById('labFinYears')?.value) || 10));
      const infl = Math.max(0, Number(document.getElementById('labFinInfl')?.value) || 0);

      this.fin.start = start;
      this.fin.monthly = monthly;
      this.fin.rate = rate;
      this.fin.years = years;
      this.fin.infl = infl;
      if (replay) this.fin.animProgress = 0;

      document.getElementById('labFinRateVal').textContent = `${rate}%`;
      document.getElementById('labFinYearsVal').textContent = `${years} yil`;
      document.getElementById('labFinInflVal').textContent = `${infl}%`;

      const series = [];
      let total = start;
      let deposited = start;
      for (let yr = 0; yr <= years; yr += 1) {
        const realVal = total / Math.pow(1 + infl / 100, yr);
        series.push({ yr, total, deposited, realVal });
        for (let m = 0; m < 12; m += 1) {
          total = total * (1 + rate / 100 / 12) + monthly;
          deposited += monthly;
        }
      }
      this.fin.series = series;

      const last = series[series.length - 1];
      const profit = last.total - last.deposited;
      const rule72 = rate > 0 ? `${formatNum(72 / rate, 1)} yil` : 'Hech qachon';

      const out = document.getElementById('labFinOutput');
      if (out) {
        out.innerHTML = `
          <div class="sim-kpi-grid">
            <div class="sim-kpi highlight">
              <span>${years} yildan keyin jami</span>
              <strong>${formatSum(last.total / 1000000)} mln</strong>
            </div>
            <div class="sim-kpi">
              <span>Sof foiz daromadi</span>
              <strong>+${formatSum(profit / 1000000)} mln</strong>
            </div>
            <div class="sim-kpi warn">
              <span>72 qoidasi (2× o‘sish)</span>
              <strong>${rule72}</strong>
            </div>
          </div>
          ${this.renderStepsHtml([
            { title: 'Kiritilgan o‘z pulingiz', text: `${formatSum(last.deposited)} so‘m (boshlang‘ich + oyliklar).` },
            { title: 'Inflyatsiya ta’siri', text: `Bugungi pul kuchida yakuniy summa ≈ ${formatSum(last.realVal)} so‘m.` },
            { title: 'Murakkab foiz kuchi', text: rate > infl ? 'Yillik foiz inflyatsiyadan yuqori — pulingiz real ko‘paymoqda!' : 'Diqqat! Inflyatsiya foizdan yuqori — pulning xarid quvvati kamayadi.' }
          ])}
        `;
      }
      if (used) this.profileStore.markSimulatorUsed('finance');
    }

    drawFinance(dt) {
      const canvas = this.canvases.finance;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      const dark = this.isDark();

      this.fin.animProgress = Math.min(1, this.fin.animProgress + dt * 0.72);
      const series = this.fin.series;
      if (!series.length) return;

      ctx.fillStyle = dark ? '#0b1426' : '#ffffff';
      ctx.fillRect(0, 0, w, h);

      const padL = 62;
      const padR = 26;
      const padT = 38;
      const padB = 46;
      const cw = w - padL - padR;
      const ch = h - padT - padB;

      const maxVal = Math.max(...series.map((s) => s.total), 1) * 1.1;

      // Gorizontal panjara chiziqlari
      ctx.font = '600 11px sans-serif';
      ctx.textAlign = 'right';
      for (let i = 0; i <= 4; i += 1) {
        const y = padT + (ch / 4) * i;
        ctx.strokeStyle = dark ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.08)';
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
        const valMln = (maxVal * (1 - i / 4)) / 1000000;
        ctx.fillStyle = dark ? '#94a3b8' : '#64748b';
        ctx.fillText(`${valMln.toFixed(0)}m`, padL - 8, y + 4);
      }

      const maxIdx = Math.max(1, (series.length - 1) * this.fin.animProgress);
      const barW = Math.max(6, (cw / series.length) * 0.56);

      // Ustunlar: kiritilgan (ko‘k) + foiz foydasi (zumrad)
      for (let i = 0; i <= Math.floor(maxIdx); i += 1) {
        const s = series[i];
        const x = padL + (i / (series.length - 1)) * cw;
        const frac = i === Math.floor(maxIdx) && maxIdx < series.length - 1 ? maxIdx - Math.floor(maxIdx) : 1;
        const totalH = (s.total / maxVal) * ch * frac;
        const depH = (s.deposited / maxVal) * ch * frac;

        ctx.fillStyle = '#10b981';
        ctx.fillRect(x - barW / 2, padT + ch - totalH, barW, totalH);

        ctx.fillStyle = '#6366f1';
        ctx.fillRect(x - barW / 2, padT + ch - depH, barW, depH);

        if (series.length <= 16 || i % 2 === 0 || i === series.length - 1) {
          ctx.fillStyle = dark ? '#94a3b8' : '#64748b';
          ctx.textAlign = 'center';
          ctx.fillText(`${s.yr}y`, x, h - 22);
        }
      }

      // Inflyatsiyadan keyingi real qiymat egri chizig‘i
      ctx.save();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      for (let i = 0; i <= Math.floor(maxIdx); i += 1) {
        const s = series[i];
        const x = padL + (i / (series.length - 1)) * cw;
        const y = padT + ch - (s.realVal / maxVal) * ch;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Legend
      ctx.textAlign = 'left';
      ctx.font = 'bold 11px sans-serif';
      const legends = [
        { c: '#10b981', t: 'Sof foiz foydasi' },
        { c: '#6366f1', t: 'Kiritilgan pul' },
        { c: '#f59e0b', t: 'Real qiymat (inflyatsiya bilan)' }
      ];
      let lx = padL;
      for (const lg of legends) {
        ctx.fillStyle = lg.c;
        ctx.fillRect(lx, 14, 10, 10);
        ctx.fillStyle = dark ? '#e2e8f0' : '#0f172a';
        ctx.fillText(lg.t, lx + 14, 23);
        lx += ctx.measureText(lg.t).width + 32;
      }
    }

    loop(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrame) / 1000));
      this.lastFrame = now;

      if (this.isVisible && !document.hidden) {
        this.time += dt;
        if (this.activeLab === 'electric') this.drawElectric(dt);
        else if (this.activeLab === 'chemistry') this.drawChemistry(dt);
        else if (this.activeLab === 'geometry') this.drawGeometry(dt);
        else if (this.activeLab === 'finance') this.drawFinance(dt);
      }

      this.rafId = window.requestAnimationFrame((t) => this.loop(t));
    }
  }

  window.HayotiyLab = LiveLabModule;
})();
