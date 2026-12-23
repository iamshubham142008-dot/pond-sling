(() => {
  'use strict';

  // =========================================================================
  // CONSTANTS & PALETTES
  // =========================================================================
  const ARENA_W = 1040;
  const ARENA_H = 620;
  const FEAST_TIME = 5.2;
  const FEVER_STREAK = 6;

  const INK = '#1b2419';

  const DAY_PALETTES = [
    {
      name: 'Morning Lotus',
      top: '#2e938a',
      mid: '#1f7070',
      bot: '#144d54',
      caustic: 'rgba(182, 245, 224, 0.14)',
      beam: 'rgba(255, 248, 210, 0.08)',
      ambient: null,
      lanterns: false,
    },
    {
      name: 'Sunlit Jade',
      top: '#329674',
      mid: '#20725f',
      bot: '#134d46',
      caustic: 'rgba(218, 250, 195, 0.14)',
      beam: 'rgba(255, 245, 190, 0.09)',
      ambient: null,
      lanterns: false,
    },
    {
      name: 'Golden Koi',
      top: '#3b826d',
      mid: '#285e59',
      bot: '#183f44',
      caustic: 'rgba(255, 222, 138, 0.16)',
      beam: 'rgba(255, 204, 118, 0.12)',
      ambient: 'rgba(255, 178, 76, 0.11)',
      lanterns: false,
    },
    {
      name: 'Lantern Twilight',
      top: '#1f5368',
      mid: '#163b52',
      bot: '#0d2538',
      caustic: 'rgba(138, 216, 232, 0.10)',
      beam: 'rgba(155, 210, 240, 0.04)',
      ambient: 'rgba(18, 32, 60, 0.18)',
      lanterns: true,
    },
  ];

  const PERK_POOL = [
    {
      id: 'fork',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#1b2419" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V10" stroke="#e05c75" stroke-width="3"/><path d="M12 10L6 4" stroke="#e05c75" stroke-width="3"/><path d="M12 10L18 4" stroke="#e05c75" stroke-width="3"/><circle cx="6" cy="4" r="2.2" fill="#ef6f85"/><circle cx="18" cy="4" r="2.2" fill="#ef6f85"/></svg>',
      name: 'Forked Tongue',
      desc: 'Fire extra sticky tongues in a fan (stacks!).',
    },
    {
      id: 'reach',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#1b2419" stroke-width="2.2" stroke-linecap="round"><path d="M3 12h18" stroke="#e05c75" stroke-width="3"/><path d="M7 8l-4 4 4 4"/><path d="M17 8l4 4-4 4"/></svg>',
      name: 'Elastic Reach',
      desc: '+28% tongue range & snappier whip speed.',
    },
    {
      id: 'wok',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#1b2419" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="12" r="7" fill="#5b6669"/><circle cx="11" cy="12" r="3" fill="#ffd24c"/><path d="M18 12h4" stroke-width="3"/></svg>',
      name: 'Wok Lid Parry',
      desc: 'Parried wasps burst in a shockwave + huge aim.',
    },
    {
      id: 'shield',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#1b2419" stroke-width="2"><ellipse cx="12" cy="15" rx="9" ry="3.5" fill="#f0b636"/><path d="M5 15Q12 4 19 15Z" fill="#ffd966"/><path d="M6.5 13Q12 15 17.5 13" stroke="#d94635" stroke-width="2.2"/></svg>',
      name: 'Lacquer Hat',
      desc: 'Golden hat rim blocks 1 hit every Day!',
    },
    {
      id: 'honey',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#1b2419" stroke-width="2"><path d="M12 3l6 4v7l-6 4-6-4V7z" fill="#f8ca3e"/><circle cx="12" cy="10.5" r="2.5" fill="#fff5cc"/></svg>',
      name: 'Honey Glaze',
      desc: 'More golden bees & +50% Feast streak timer.',
    },
    {
      id: 'boots',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#1b2419" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 19l4-8 4 4 4-9" stroke="#3c9b5b" stroke-width="2.8"/><path d="M4 19h16"/></svg>',
      name: 'Spring Ankles',
      desc: 'Faster leaps + hopping onto Turtles flips them!',
    },
    {
      id: 'croak',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#1b2419" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="12" r="4" fill="#68ba4f"/><path d="M15 8a6 6 0 0 1 0 8" stroke="#f0b636" stroke-width="2.4"/><path d="M18 5a10 10 0 0 1 0 14" stroke="#f0b636" stroke-width="2.4"/></svg>',
      name: 'Ribbit Boom',
      desc: 'Every hop pushes nearby wasps & pops snacks.',
    },
    {
      id: 'lotus',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#1b2419" stroke-width="1.8"><path d="M12 4c2.5 4 2.5 8 0 12-2.5-4-2.5-8 0-12z" fill="#f9a8bd"/><path d="M5 10c4 0 7 3 7 6-4 0-7-2-7-6z" fill="#f489a6"/><path d="M19 10c-4 0-7 3-7 6 4 0 7-2 7-6z" fill="#f489a6"/><circle cx="12" cy="14" r="2" fill="#ffd24c"/></svg>',
      name: 'Lucky Lotus',
      desc: 'Heal +1 Heart right now (up to 5 max).',
    },
  ];

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  const rand = (lo, hi) => lo + Math.random() * (hi - lo);
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeOutBack = (t) => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  function pointToSegDist(px, py, ax, ay, bx, by) {
    const abx = bx - ax, aby = by - ay;
    const lenSq = abx * abx + aby * aby || 1;
    const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
    return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
  }

  // =========================================================================
  // MAIN GAME CLASS
  // =========================================================================
  class PondSling {
    constructor() {
      this.canvas = document.getElementById('game');
      this.ctx = this.canvas.getContext('2d');
      this.audio = new window.PondAudio();

      // DOM elements
      this.hud = document.getElementById('hud');
      this.elWaveLabel = document.getElementById('wave-label');
      this.elWaveCount = document.getElementById('wave-count');
      this.elWaveBar = document.getElementById('wave-bar');
      this.elPerkIcons = document.getElementById('perk-icons');
      this.elScore = document.getElementById('score-val');
      this.elStreakWrap = document.getElementById('streak-wrap');
      this.elStreakText = document.getElementById('streak-text');
      this.elStreakBar = document.getElementById('streak-bar');
      this.elHearts = document.getElementById('hearts');
      this.elHint = document.getElementById('hint-pill');
      this.elSndOn = document.getElementById('icon-snd-on');
      this.elSndOff = document.getElementById('icon-snd-off');

      this.ovTitle = document.getElementById('overlay-title');
      this.ovPerks = document.getElementById('overlay-perks');
      this.ovPause = document.getElementById('overlay-pause');
      this.ovGameOver = document.getElementById('overlay-gameover');
      this.elPerkKicker = document.getElementById('perk-kicker');
      this.elPerkCards = document.getElementById('perk-cards');
      this.elTitleBest = document.getElementById('title-best');
      this.elTitleBestVal = document.getElementById('title-best-val');

      this.elFinalScore = document.getElementById('final-score');
      this.elNewBest = document.getElementById('new-best');
      this.elStDay = document.getElementById('st-day');
      this.elStBugs = document.getElementById('st-bugs');
      this.elStParries = document.getElementById('st-parries');
      this.elStStreak = document.getElementById('st-streak');

      // Viewport
      this.dpr = 1;
      this.vw = 1280;
      this.vh = 720;
      this.scale = 1;
      this.ox = 0;
      this.oy = 0;

      // Best score & mute state (loaded via Bridge Storage before game boot)
      const pg = window.pgData || { bestScore: 0, muted: false };
      this.bestScore = Math.max(0, parseInt(pg.bestScore, 10) || 0);
      this.platformPaused = false;
      this.readySent = false;
      if (pg.muted) {
        this.audio.setUserMuted(true);
        this.elSndOn.classList.add('hidden');
        this.elSndOff.classList.remove('hidden');
      }

      // Game mode: 'title' | 'playing' | 'perks' | 'paused' | 'gameover'
      this.mode = 'title';
      this.time = 0;
      this.hitstop = 0;
      this.shakeMag = 0;
      this.flashAlpha = 0;
      this.flashColor = '#fff7d6';
      this.feverBeatTimer = 0;

      // Pointer in arena coords
      this.mouse = { x: ARENA_W * 0.5, y: ARENA_H * 0.35, active: false };

      // Ambient world props
      this.koiList = [];
      this.reeds = [];
      this.stones = [];
      this.petals = [];
      this.lanterns = [];
      this.bubbles = [];
      this.ripples = [];
      this.particles = [];
      this.floats = [];
      this.fireflies = [];

      // Gameplay entities
      this.pads = [];
      this.critters = [];
      this.turtles = [];
      this.goldenKoi = null;
      this.pike = null;
      this.tongues = [];
      this.nextId = 1;

      // Bento the Frog
      this.frog = null;

      // Run state
      this.score = 0;
      this.day = 1;
      this.dayGoal = 10;
      this.dayProgress = 0;
      this.bugsGulped = 0;
      this.parries = 0;
      this.streak = 0;
      this.maxStreak = 1;
      this.feastTimer = 0;
      this.hp = 3;
      this.maxHp = 3;
      this.hatShield = false;
      this.perks = {}; // id -> count
      this.didEatOnce = false;
      this.didHopOnce = false;

      // Spawners
      this.bugTimer = 0.7;
      this.waspTimer = 4.2;
      this.turtleTimer = 9.0;
      this.pikeTimer = 6.5;
      this.koiJumpTimer = 14.0;
      this.titleDemoTimer = 2.8;

      this._buildWorld();
      this._resetPads();
      this._resetFrog();
      this._seedTitleCritters();
      this._applyDeviceHints();
      this._bindEvents();
      this._resize();
      this._updateBestUI();

      this.lastTs = performance.now();
      requestAnimationFrame((ts) => this._loop(ts));
    }

    _applyDeviceHints() {
      const isTouch = !!window.pgIsTouch;
      const hint = document.getElementById('hint-text');
      const strip = document.getElementById('controls-strip');
      const goKey = document.getElementById('gameover-key-hint');
      if (hint) {
        hint.innerHTML = isTouch
          ? '<strong>Tap</strong> Bugs / Parry Wasps &bull; <strong>Tap Pad</strong> Hop'
          : '<strong>Click</strong> Bugs / Parry Wasps &bull; <strong>WASD / Click Pad</strong> Hop';
      }
      if (strip) {
        strip.innerHTML = isTouch
          ? '<span><b>Tap</b> Tongue Snap</span><span><b>Tap Pad</b> Hop</span><span><b>Smack Red Wasps</b> Home Run!</span>'
          : '<span><b>Click</b> Tongue Snap</span><span><b>Right-Click / WASD / Pad</b> Hop</span><span><b>Smack Red Wasps</b> Home Run!</span>';
      }
      if (goKey) {
        goKey.textContent = isTouch ? 'Tap Play Again to jump back in' : 'Space or R to jump back in';
      }
    }

    onBridgeReady() {
      const hasBridge = typeof window.bridge !== 'undefined' && window.bridge && window.bridge.platform;
      if (hasBridge) {
        try {
          if (window.bridge.platform.isAudioEnabled === false) {
            this.audio.setPlatformMuted(true);
          }
          if (window.bridge.EVENT_NAME) {
            if (window.bridge.EVENT_NAME.AUDIO_STATE_CHANGED) {
              window.bridge.platform.on(window.bridge.EVENT_NAME.AUDIO_STATE_CHANGED, (isEnabled) => {
                this.audio.setPlatformMuted(!isEnabled);
              });
            }
            if (window.bridge.EVENT_NAME.PAUSE_STATE_CHANGED) {
              window.bridge.platform.on(window.bridge.EVENT_NAME.PAUSE_STATE_CHANGED, (isPaused) => {
                this._setPlatformPause(!!isPaused);
              });
            }
          }
          if (window.bridge.advertisement && window.bridge.advertisement.interstitialState === 'opened') {
            this._setPlatformPause(true);
            this.audio.setPlatformMuted(true);
          }
        } catch (e) {}
      }

      document.addEventListener('visibilitychange', () => {
        this._setPlatformPause(document.hidden);
      });

      this._applyDeviceHints();
      this._updateBestUI();
      this.ovTitle.classList.remove('hidden');

      if (!this.readySent) {
        this.readySent = true;
        requestAnimationFrame(() => {
          if (typeof window.pgSend === 'function') window.pgSend('game_ready');
        });
      }
    }

    _setPlatformPause(paused) {
      this.platformPaused = !!paused;
      this.audio.setPauseMuted(this.platformPaused);
      if (!this.platformPaused) {
        this.lastTs = performance.now();
      }
    }

    // -----------------------------------------------------------------------
    // WORLD & SCENERY SETUP
    // -----------------------------------------------------------------------
    _buildWorld() {
      // 6 sculpted underwater swimming Koi
      const koiColors = [
        { body: '#f8efe0', spots: '#e04f32', fin: 'rgba(255,244,225,0.55)' }, // Kohaku
        { body: '#f2b838', spots: '#f7de8d', fin: 'rgba(255,228,150,0.55)' }, // Yamabuki
        { body: '#e85d3c', spots: '#fdf3e2', fin: 'rgba(255,214,190,0.52)' }, // Red-white
        { body: '#faf3e6', spots: '#262f34', fin: 'rgba(255,248,232,0.5)' },  // Shiro
        { body: '#f29a38', spots: '#fff3d6', fin: 'rgba(255,220,170,0.52)' }, // Orenji
      ];
      this.koiList = [];
      for (let i = 0; i < 6; i++) {
        const pal = koiColors[i % koiColors.length];
        this.koiList.push({
          x: rand(60, ARENA_W - 60),
          y: rand(60, ARENA_H - 60),
          angle: rand(0, Math.PI * 2),
          targetAngle: rand(0, Math.PI * 2),
          turnTimer: rand(1.5, 4.0),
          speed: rand(26, 46),
          size: rand(0.85, 1.3),
          phase: rand(0, Math.PI * 2),
          pal,
        });
      }

      // Floating warm paper lanterns (visible at twilight)
      this.lanterns = [
        { x: 64, y: 88, ph: 0.4 },
        { x: ARENA_W - 62, y: 92, ph: 1.9 },
        { x: 86, y: ARENA_H - 72, ph: 3.1 },
        { x: ARENA_W - 76, y: ARENA_H - 78, ph: 4.5 },
      ];

      // Ambient drifting blossom petals
      this.petals = [];
      for (let i = 0; i < 14; i++) {
        this.petals.push({
          x: rand(0, ARENA_W),
          y: rand(0, ARENA_H),
          vx: rand(6, 14),
          vy: rand(-3, 5),
          rot: rand(0, Math.PI * 2),
          vrot: rand(-0.6, 0.6),
          size: rand(4, 8),
        });
      }

      // Ambient twilight fireflies
      this.fireflies = [];
      for (let i = 0; i < 18; i++) {
        this.fireflies.push({
          x: rand(0, ARENA_W),
          y: rand(0, ARENA_H),
          ph: rand(0, Math.PI * 2),
          r: rand(2, 4),
        });
      }

      // Border mossy river stones
      this.stones = [
        { x: 18, y: 24, rx: 56, ry: 40, rot: -0.25 },
        { x: 84, y: -2, rx: 42, ry: 30, rot: 0.15 },
        { x: ARENA_W - 22, y: 26, rx: 58, ry: 42, rot: 0.3 },
        { x: ARENA_W - 92, y: 0, rx: 38, ry: 26, rot: -0.1 },
        { x: 14, y: ARENA_H - 18, rx: 54, ry: 38, rot: 0.2 },
        { x: ARENA_W - 20, y: ARENA_H - 22, rx: 60, ry: 40, rot: -0.22 },
      ];

      // Swaying cattails & reed clusters
      this.reeds = [
        { x: 34, y: 80, h: 66, lean: 0.22, ph: 0.1, cattail: true },
        { x: 52, y: 58, h: 54, lean: 0.38, ph: 1.2, cattail: false },
        { x: 16, y: 120, h: 48, lean: 0.12, ph: 2.3, cattail: false },
        { x: ARENA_W - 36, y: 90, h: 64, lean: -0.24, ph: 0.9, cattail: true },
        { x: ARENA_W - 56, y: 66, h: 52, lean: -0.35, ph: 2.1, cattail: false },
        { x: ARENA_W - 30, y: ARENA_H - 76, h: 58, lean: -0.28, ph: 3.1, cattail: true },
        { x: 38, y: ARENA_H - 68, h: 56, lean: 0.25, ph: 1.6, cattail: true },
      ];
    }

    _resetPads() {
      // 6 balanced, readable lilypads in a scenic ring + center hero pad
      this.pads = [
        { id: 0, x: ARENA_W * 0.5, y: ARENA_H * 0.54, r: 58, rot: -0.4, phase: 0.0, bounce: 0, vbounce: 0, blossom: true, fragile: false, sink: 0, submerged: false, regrow: 0 },
        { id: 1, x: ARENA_W * 0.27, y: ARENA_H * 0.34, r: 52, rot: 0.8, phase: 1.1, bounce: 0, vbounce: 0, blossom: false, fragile: false, sink: 0, submerged: false, regrow: 0 },
        { id: 2, x: ARENA_W * 0.73, y: ARENA_H * 0.34, r: 52, rot: 2.4, phase: 2.3, bounce: 0, vbounce: 0, blossom: false, fragile: false, sink: 0, submerged: false, regrow: 0 },
        { id: 3, x: ARENA_W * 0.23, y: ARENA_H * 0.71, r: 50, rot: -1.7, phase: 3.4, bounce: 0, vbounce: 0, blossom: false, fragile: false, sink: 0, submerged: false, regrow: 0 },
        { id: 4, x: ARENA_W * 0.77, y: ARENA_H * 0.71, r: 50, rot: 1.3, phase: 4.2, bounce: 0, vbounce: 0, blossom: false, fragile: false, sink: 0, submerged: false, regrow: 0 },
        { id: 5, x: ARENA_W * 0.5, y: ARENA_H * 0.23, r: 48, rot: 0.15, phase: 5.0, bounce: 0, vbounce: 0, blossom: false, fragile: false, sink: 0, submerged: false, regrow: 0 },
      ];
    }

    _resetFrog() {
      const startPad = this.pads[0];
      this.frog = {
        padId: 0,
        x: startPad.x,
        y: startPad.y,
        // Hop arc state
        hopping: false,
        hopT: 0,
        hopDur: 0.28,
        fromX: startPad.x,
        fromY: startPad.y,
        toX: startPad.x,
        toY: startPad.y,
        toPadId: 0,
        jumpHeight: 0,
        // Expressive animation
        lookAngle: -Math.PI * 0.5,
        sqX: 1,
        sqY: 1,
        blinkTimer: rand(1.8, 3.6),
        blinking: 0,
        puffTimer: rand(2.2, 4.0),
        puff: 0,
        happyTimer: 0,
        cheekTimer: 0,
        dizzyTimer: 0,
        snapSquint: 0,
        invuln: 0,
        ribbon: [
          { x: startPad.x, y: startPad.y },
          { x: startPad.x, y: startPad.y + 12 },
          { x: startPad.x, y: startPad.y + 24 },
        ],
      };
    }

    _seedTitleCritters() {
      this.critters = [];
      for (let i = 0; i < 4; i++) {
        this._spawnBug(i === 0 ? 'bee' : 'dragonfly', true);
      }
      this._spawnBug('firefly', true);
    }

    // -----------------------------------------------------------------------
    // RESIZING & INPUT
    // -----------------------------------------------------------------------
    _resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.vw = window.innerWidth;
      this.vh = window.innerHeight;
      this.canvas.width = Math.round(this.vw * this.dpr);
      this.canvas.height = Math.round(this.vh * this.dpr);

      const padX = this.vw < 640 ? 12 : 28;
      const padTop = this.vw < 640 ? 64 : 74;
      const padBot = this.vw < 640 ? 22 : 28;
      this.scale = Math.min((this.vw - padX * 2) / ARENA_W, (this.vh - padTop - padBot) / ARENA_H);
      this.ox = (this.vw - ARENA_W * this.scale) * 0.5;
      this.oy = padTop + (this.vh - padTop - padBot - ARENA_H * this.scale) * 0.5;
    }

    _toArena(cx, cy) {
      return {
        x: (cx - this.ox) / this.scale,
        y: (cy - this.oy) / this.scale,
      };
    }

    _bindEvents() {
      window.addEventListener('resize', () => this._resize());

      this.canvas.addEventListener('pointermove', (e) => {
        const p = this._toArena(e.clientX, e.clientY);
        this.mouse.x = p.x;
        this.mouse.y = p.y;
        this.mouse.active = true;
      });

      this.canvas.addEventListener('pointerdown', (e) => {
        this.audio.unlock();
        if (this.mode !== 'playing') return;
        const p = this._toArena(e.clientX, e.clientY);
        this.mouse.x = p.x;
        this.mouse.y = p.y;
        this.mouse.active = true;

        if (e.button === 2) {
          this._hopTowardPoint(p.x, p.y);
          return;
        }
        this._handleSmartClick(p.x, p.y);
      });

      this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

      // Keyboard controls: WASD/Arrows hop, Space dodge-hop, P pause, M mute (Esc reserved by browser)
      window.addEventListener('keydown', (e) => {
        if (e.code === 'KeyM') {
          const m = this.audio.toggle();
          this.elSndOn.classList.toggle('hidden', m);
          this.elSndOff.classList.toggle('hidden', !m);
          if (typeof window.pgSave === 'function') window.pgSave(this.bestScore, m);
          return;
        }
        if (e.code === 'KeyP') {
          if (this.mode === 'playing') this.togglePause(true);
          else if (this.mode === 'paused') this.togglePause(false);
          return;
        }
        if (this.mode === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
          e.preventDefault();
          this.audio.unlock();
          this.startGame();
          return;
        }
        if (this.mode === 'gameover' && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyR')) {
          e.preventDefault();
          this.audio.unlock();
          this.startGame();
          return;
        }
        if (this.mode !== 'playing') return;

        if (e.code === 'KeyW' || e.code === 'ArrowUp') { e.preventDefault(); this._hopDir(0, -1); }
        else if (e.code === 'KeyS' || e.code === 'ArrowDown') { e.preventDefault(); this._hopDir(0, 1); }
        else if (e.code === 'KeyA' || e.code === 'ArrowLeft') { e.preventDefault(); this._hopDir(-1, 0); }
        else if (e.code === 'KeyD' || e.code === 'ArrowRight') { e.preventDefault(); this._hopDir(1, 0); }
        else if (e.code === 'Space' || e.code === 'ShiftLeft') { e.preventDefault(); this._hopSafest(); }
      });

      // UI buttons
      document.getElementById('btn-play').addEventListener('click', () => {
        this.audio.unlock();
        this.startGame();
      });
      document.getElementById('btn-retry').addEventListener('click', () => {
        this.audio.unlock();
        this.startGame();
      });
      document.getElementById('btn-resume').addEventListener('click', () => this.togglePause(false));
      document.getElementById('btn-restart').addEventListener('click', () => this.startGame());
      document.getElementById('btn-pause').addEventListener('click', () => {
        if (this.mode === 'playing') this.togglePause(true);
        else if (this.mode === 'paused') this.togglePause(false);
      });
      document.getElementById('btn-mute').addEventListener('click', () => {
        const m = this.audio.toggle();
        this.elSndOn.classList.toggle('hidden', m);
        this.elSndOff.classList.toggle('hidden', !m);
        if (typeof window.pgSave === 'function') window.pgSave(this.bestScore, m);
      });
    }

    // Smart left-click: prioritizes snapping bugs/wasps/koi near cursor, else hops clicked pad!
    _handleSmartClick(x, y) {
      const targetHit = this._findClickableTarget(x, y, 44);
      if (!targetHit && !this.frog.hopping) {
        const pad = this.pads.find((pd) => !pd.submerged && pd.id !== this.frog.padId && dist(x, y, pd.x, pd.y) <= pd.r + 12);
        if (pad) {
          this._hopToPad(pad);
          return;
        }
      }
      this._snapTongue(x, y);
    }

    _findClickableTarget(x, y, radius) {
      let best = null, bestD = radius;
      for (const c of this.critters) {
        if (c.caught || c.parried) continue;
        const d = dist(x, y, c.x, c.y);
        if (d < bestD + c.r * 0.5) {
          bestD = d;
          best = c;
        }
      }
      if (this.goldenKoi && !this.goldenKoi.caught) {
        if (dist(x, y, this.goldenKoi.x, this.goldenKoi.y) < radius + 24) return this.goldenKoi;
      }
      for (const t of this.turtles) {
        if (!t.flipped && dist(x, y, t.x, t.y) < radius + t.r * 0.4) return t;
      }
      return best;
    }

    // -----------------------------------------------------------------------
    // GAME LIFECYCLE
    // -----------------------------------------------------------------------
    startGame() {
      this.mode = 'playing';
      this.ovTitle.classList.add('hidden');
      this.ovPerks.classList.add('hidden');
      this.ovPause.classList.add('hidden');
      this.ovGameOver.classList.add('hidden');
      this.hud.classList.remove('hidden');
      this.elHint.classList.remove('hidden', 'fade');

      this.score = 0;
      this.day = 1;
      this.dayGoal = 10;
      this.dayProgress = 0;
      this.bugsGulped = 0;
      this.parries = 0;
      this.streak = 0;
      this.maxStreak = 1;
      this.feastTimer = 0;
      this.hp = 3;
      this.maxHp = 3;
      this.hatShield = false;
      this.perks = {};
      this.didEatOnce = false;
      this.didHopOnce = false;

      this.hitstop = 0;
      this.shakeMag = 0;
      this.flashAlpha = 0;
      this.critters = [];
      this.turtles = [];
      this.tongues = [];
      this.goldenKoi = null;
      this.pike = null;
      this.particles = [];
      this.floats = [];
      this.ripples = [];

      this._resetPads();
      this._resetFrog();

      // Immediate juicy opening critters!
      this._spawnBug('dragonfly');
      this._spawnBug('dragonfly');
      this._spawnBug('bee');
      this._spawnBug('dragonfly');

      this.bugTimer = 1.6;
      this.waspTimer = 4.6;
      this.turtleTimer = 12.0;
      this.pikeTimer = 7.2;
      this.koiJumpTimer = 16.0;

      this.audio.ribbit(1.12);
      this._addRipple(this.frog.x, this.frog.y, 18, 95, 'rgba(255,255,255,0.75)');
      this._syncHUD();
      if (typeof window.pgSend === 'function') window.pgSend('level_started', { world: 'pond', level: '1' });
    }

    togglePause(pause) {
      if (pause && this.mode === 'playing') {
        this.mode = 'paused';
        this.ovPause.classList.remove('hidden');
        if (typeof window.pgSend === 'function') window.pgSend('level_paused', { world: 'pond', level: String(this.day) });
      } else if (!pause && this.mode === 'paused') {
        this.mode = 'playing';
        this.ovPause.classList.add('hidden');
        this.lastTs = performance.now();
        if (typeof window.pgSend === 'function') window.pgSend('level_resumed', { world: 'pond', level: String(this.day) });
      }
    }

    _perkCount(id) {
      return this.perks[id] || 0;
    }

    _getFeastDuration() {
      return FEAST_TIME * (1 + this._perkCount('honey') * 0.5);
    }

    _triggerDayClear() {
      this.audio.waveClear();
      this.frog.happyTimer = 1.8;
      this.pike = null;
      this.tongues = [];
      this.critters = this.critters.filter((c) => !c.caught);
      if (this.goldenKoi && this.goldenKoi.caught) this.goldenKoi = null;
      this.score += 300 * this.day;
      this._addFloat(this.frog.x, this.frog.y - 54, `DAY ${this.day} CLEAR!`, '#f7c948', 1.35);
      this._spawnBurst(this.frog.x, this.frog.y, 20, '#ffe066', true);

      // Present 3 random perks
      this.mode = 'perks';
      this.elPerkKicker.textContent = `DAY ${this.day} CLEARED! +${300 * this.day}`;
      const shuffled = [...PERK_POOL].sort(() => Math.random() - 0.5).slice(0, 3);
      this.elPerkCards.innerHTML = '';
      shuffled.forEach((pk) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'perk-card';
        btn.innerHTML = `<div class="perk-ico">${pk.icon}</div><div class="perk-name">${pk.name}</div><div class="perk-desc">${pk.desc}</div>`;
        btn.addEventListener('click', () => {
          this.audio.unlock();
          this._selectPerk(pk);
        });
        this.elPerkCards.appendChild(btn);
      });
      this.ovPerks.classList.remove('hidden');
      this._syncHUD();
      if (typeof window.pgSend === 'function') window.pgSend('level_completed', { world: 'pond', level: String(this.day) });
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        if (typeof window.pgSave === 'function') window.pgSave(this.bestScore, this.audio.muted);
      }
      if (typeof window.pgShowInterstitial === 'function') window.pgShowInterstitial('day_clear');
    }

    _selectPerk(pk) {
      this.audio.pickPerk();
      this.perks[pk.id] = (this.perks[pk.id] || 0) + 1;
      if (pk.id === 'lotus') {
        this.maxHp = Math.min(5, Math.max(this.maxHp, this.hp + 1));
        this.hp = Math.min(this.maxHp, this.hp + 1);
      }
      if (pk.id === 'shield') this.hatShield = true;

      // Advance to next Day!
      this.day += 1;
      this.dayProgress = 0;
      this.dayGoal = 10 + (this.day - 1) * 4;
      if (this._perkCount('shield') > 0) this.hatShield = true;

      // Starting Day 2, make one outer pad a fun wobbling Cracked Autumn Pad!
      if (this.day >= 2) {
        this.pads.forEach((pd) => { pd.submerged = false; pd.sink = 0; pd.regrow = 0; pd.fragile = false; });
        const idx = 1 + ((this.day - 2) % 4);
        this.pads[idx].fragile = true;
      }

      this.critters = this.critters.filter((c) => c.type !== 'wasp' && !c.parried);
      this.turtles = [];
      this.pike = null;
      this._spawnBug('dragonfly');
      this._spawnBug('bee');
      this._spawnBug('firefly');

      this.pikeTimer = Math.max(4.5, 7.5 - this.day * 0.35);
      this.waspTimer = Math.max(2.4, 4.4 - this.day * 0.3);
      this.turtleTimer = Math.max(6.5, 11.5 - this.day * 0.7);
      this.koiJumpTimer = 11.0;

      this.ovPerks.classList.add('hidden');
      this.mode = 'playing';
      this.lastTs = performance.now();
      this._syncHUD();
      if (typeof window.pgSend === 'function') window.pgSend('level_started', { world: 'pond', level: String(this.day) });
    }

    _triggerGameOver() {
      this.mode = 'gameover';
      this.audio.gameOver();
      this.elHint.classList.add('hidden');
      this.tongues = [];

      const isBest = this.score > this.bestScore;
      if (isBest) {
        this.bestScore = this.score;
        if (typeof window.pgSave === 'function') window.pgSave(this.bestScore, this.audio.muted);
      }
      this._updateBestUI();

      this.elFinalScore.textContent = String(this.score);
      this.elNewBest.classList.toggle('hidden', !isBest);
      this.elStDay.textContent = String(this.day);
      this.elStBugs.textContent = String(this.bugsGulped);
      this.elStParries.textContent = String(this.parries);
      this.elStStreak.textContent = `x${this.maxStreak}`;
      this.ovGameOver.classList.remove('hidden');
      if (typeof window.pgSend === 'function') window.pgSend('level_failed', { world: 'pond', level: String(this.day) });
      if (typeof window.pgShowInterstitial === 'function') window.pgShowInterstitial('game_over');
    }

    _updateBestUI() {
      if (this.bestScore > 0) {
        this.elTitleBest.classList.remove('hidden');
        this.elTitleBestVal.textContent = String(this.bestScore);
      }
    }

    // -----------------------------------------------------------------------
    // FROG ACTIONS: HOP & TONGUE SNAP
    // -----------------------------------------------------------------------
    _hopToPad(pad) {
      if (this.frog.hopping || !pad || pad.submerged || pad.id === this.frog.padId) return;
      const oldPad = this.pads[this.frog.padId];
      if (oldPad) {
        oldPad.vbounce -= 7.5;
        this._addRipple(oldPad.x, oldPad.y, oldPad.r * 0.5, oldPad.r * 1.45, 'rgba(255,255,255,0.68)');
      }

      // Ribbit Boom perk pushes wasps back on takeoff!
      if (this._perkCount('croak') > 0) {
        this._addRipple(this.frog.x, this.frog.y, 18, 130, 'rgba(255,235,130,0.8)');
        for (const c of this.critters) {
          if (c.type === 'wasp' && !c.parried) {
            const d = dist(this.frog.x, this.frog.y, c.x, c.y);
            if (d < 140) {
              const a = Math.atan2(c.y - this.frog.y, c.x - this.frog.x);
              c.vx += Math.cos(a) * 280;
              c.vy += Math.sin(a) * 280;
              c.state = 'hover';
              c.timer = 1.1;
            }
          }
        }
      }

      this.frog.hopping = true;
      this.frog.hopT = 0;
      const speedMul = 1 + this._perkCount('boots') * 0.28;
      const d = dist(this.frog.x, this.frog.y, pad.x, pad.y);
      this.frog.hopDur = clamp(d / (1180 * speedMul), 0.19, 0.34);
      this.frog.fromX = this.frog.x;
      this.frog.fromY = this.frog.y;
      this.frog.toX = pad.x;
      this.frog.toY = pad.y;
      this.frog.toPadId = pad.id;
      this.frog.lookAngle = Math.atan2(pad.y - this.frog.y, pad.x - this.frog.x);
      this.frog.sqX = 0.72;
      this.frog.sqY = 1.32;
      this.didHopOnce = true;
      if (this.didEatOnce && this.didHopOnce) this.elHint.classList.add('fade');

      this.audio.hop();
      this.audio.splash(0.65);
      this._spawnDrops(this.frog.x, this.frog.y, 7);
    }

    _hopTowardPoint(tx, ty) {
      let best = null, bestD = Infinity;
      for (const pd of this.pads) {
        if (pd.submerged || pd.id === this.frog.padId) continue;
        const d = dist(tx, ty, pd.x, pd.y);
        if (d < bestD) { bestD = d; best = pd; }
      }
      if (best) this._hopToPad(best);
    }

    _hopDir(dx, dy) {
      let best = null, bestScore = -Infinity;
      for (const pd of this.pads) {
        if (pd.submerged || pd.id === this.frog.padId) continue;
        const vx = pd.x - this.frog.x;
        const vy = pd.y - this.frog.y;
        const d = Math.hypot(vx, vy) || 1;
        const dot = (vx * dx + vy * dy) / d;
        if (dot > 0.32) {
          const score = dot * 320 - d * 0.4;
          if (score > bestScore) { bestScore = score; best = pd; }
        }
      }
      if (best) this._hopToPad(best);
    }

    _hopSafest() {
      let best = null, bestScore = -Infinity;
      for (const pd of this.pads) {
        if (pd.submerged || pd.id === this.frog.padId) continue;
        let safety = 0;
        if (this.pike && this.pike.padId === pd.id) safety -= 500;
        for (const c of this.critters) {
          if (c.type === 'wasp' && !c.parried) safety += Math.min(dist(pd.x, pd.y, c.x, c.y), 260);
        }
        for (const t of this.turtles) {
          if (!t.flipped) safety += Math.min(dist(pd.x, pd.y, t.x, t.y), 220);
        }
        if (pd.fragile) safety -= 40;
        if (safety > bestScore) { bestScore = safety; best = pd; }
      }
      if (best) this._hopToPad(best);
    }

    _snapTongue(tx, ty) {
      if (this.tongues.some((tg) => tg.phase === 'out')) return; // one clean shot at a time

      const angle = Math.atan2(ty - this.frog.y, tx - this.frog.x);
      this.frog.lookAngle = angle;
      this.frog.snapSquint = 0.22;
      this.frog.sqX = 1.24;
      this.frog.sqY = 0.8;

      const fever = this.streak >= FEVER_STREAK;
      const maxLen = (355 + (fever ? 65 : 0)) * (1 + this._perkCount('reach') * 0.28);
      const speedMul = 1 + this._perkCount('reach') * 0.22 + (fever ? 0.16 : 0);

      // Forked Tongue perk spawns 1, 3, or 5 fan tongues!
      const forks = this._perkCount('fork');
      const angles = [angle];
      if (forks >= 1) angles.push(angle - 0.19, angle + 0.19);
      if (forks >= 2) angles.push(angle - 0.36, angle + 0.36);

      angles.forEach((ang, idx) => {
        // Gentle smart aim-assist toward closest bug/wasp near aim line for primary tongue
        let finalAng = ang;
        let len = maxLen;
        if (idx === 0) {
          let assist = null, bestScore = 44;
          for (const c of this.critters) {
            if (c.caught || c.parried) continue;
            const d = dist(this.frog.x, this.frog.y, c.x, c.y);
            if (d > maxLen + 20) continue;
            const pd = pointToSegDist(c.x, c.y, this.frog.x, this.frog.y, this.frog.x + Math.cos(ang) * maxLen, this.frog.y + Math.sin(ang) * maxLen);
            if (pd < bestScore) { bestScore = pd; assist = c; }
          }
          if (assist) {
            finalAng = Math.atan2(assist.y - this.frog.y, assist.x - this.frog.x);
            len = Math.min(maxLen, dist(this.frog.x, this.frog.y, assist.x, assist.y) + 28);
          }
        }
        this.tongues.push({
          angle: finalAng,
          len: 0,
          maxLen: len,
          phase: 'out',
          speedOut: 1950 * speedMul,
          speedIn: 1450 * speedMul,
          caught: [],
          tipX: this.frog.x,
          tipY: this.frog.y,
        });
      });

      this.audio.tongueSnap();
    }

    // -----------------------------------------------------------------------
    // SPAWNERS
    // -----------------------------------------------------------------------
    _spawnBug(forcedType = null, gentle = false) {
      if (this.critters.filter((c) => c.type !== 'wasp').length >= 9) return;
      const honey = this._perkCount('honey');
      let type = forcedType;
      if (!type) {
        const r = Math.random();
        if (r < 0.14 + honey * 0.06) type = 'firefly';
        else if (r < 0.42 + honey * 0.1) type = 'bee';
        else type = 'dragonfly';
      }
      const side = Math.floor(Math.random() * 4);
      let x, y;
      if (side === 0) { x = rand(70, ARENA_W - 70); y = -28; }
      else if (side === 1) { x = ARENA_W + 28; y = rand(70, ARENA_H - 70); }
      else if (side === 2) { x = rand(70, ARENA_W - 70); y = ARENA_H + 28; }
      else { x = -28; y = rand(70, ARENA_H - 70); }

      if (gentle) {
        x = rand(150, ARENA_W - 150);
        y = rand(120, ARENA_H - 130);
      }

      const tx = rand(130, ARENA_W - 130);
      const ty = rand(110, ARENA_H - 120);
      this.critters.push({
        id: this.nextId++,
        type,
        x, y,
        vx: 0, vy: 0,
        tx, ty,
        r: type === 'bee' ? 19 : type === 'firefly' ? 16 : 18,
        wingPh: rand(0, Math.PI * 2),
        hoverT: rand(1.4, 3.0),
        caught: false,
        parried: false,
        pts: type === 'firefly' ? 350 : type === 'bee' ? 200 : 100,
        life: rand(11, 16),
      });
    }

    _spawnWasp() {
      const cap = Math.min(4, 1 + Math.floor(this.day / 2));
      if (this.critters.filter((c) => c.type === 'wasp' && !c.parried).length >= cap) return;
      const edge = Math.random() < 0.5 ? -36 : ARENA_W + 36;
      const y = rand(90, ARENA_H - 110);
      this.critters.push({
        id: this.nextId++,
        type: 'wasp',
        x: edge,
        y,
        vx: 0, vy: 0,
        tx: edge < 0 ? rand(140, 290) : rand(ARENA_W - 290, ARENA_W - 140),
        ty: rand(110, ARENA_H - 150),
        r: 21,
        wingPh: rand(0, Math.PI * 2),
        state: 'enter', // 'enter' | 'hover' | 'aim' | 'charge'
        timer: 1.4,
        chargeAng: 0,
        caught: false,
        parried: false,
        spin: 0,
        pts: 500,
        life: 18,
      });
    }

    _spawnTurtle() {
      if (this.turtles.length >= Math.min(2, Math.floor(this.day / 2) + 1)) return;
      const left = Math.random() < 0.5;
      const y = rand(140, ARENA_H - 130);
      this.turtles.push({
        id: this.nextId++,
        x: left ? -42 : ARENA_W + 42,
        y,
        vx: 0, vy: 0,
        r: 28,
        angle: left ? 0 : Math.PI,
        swimPh: rand(0, Math.PI * 2),
        flipped: false,
        flipT: 0,
        chompT: 0,
      });
    }

    _spawnPike() {
      if (this.pike) return;
      const pad = this.pads[this.frog.padId];
      if (!pad || pad.submerged) return;
      this.pike = {
        padId: pad.id,
        x: pad.x,
        y: pad.y,
        phase: 'warn', // 'warn' | 'breach' | 'sink'
        t: 0,
        warnDur: Math.max(1.05, 1.45 - this.day * 0.05),
        bubbleTick: 0.25,
        didChomp: false,
      };
      this.audio.pikeBubble();
    }

    _spawnGoldenKoi() {
      if (this.goldenKoi) return;
      const left = Math.random() < 0.5;
      this.goldenKoi = {
        id: this.nextId++,
        type: 'koi',
        x: left ? 90 : ARENA_W - 90,
        y: ARENA_H * 0.65,
        startX: left ? 80 : ARENA_W - 80,
        endX: left ? ARENA_W - 80 : 80,
        baseY: rand(ARENA_H * 0.36, ARENA_H * 0.66),
        t: 0,
        dur: 2.35,
        r: 28,
        caught: false,
      };
      this.audio.splash(1.0);
      this._addRipple(this.goldenKoi.startX, this.goldenKoi.baseY, 16, 85, 'rgba(255,228,130,0.85)');
    }

    // -----------------------------------------------------------------------
    // FX & SCORING HELPERS
    // -----------------------------------------------------------------------
    _addRipple(x, y, r, maxR, color = 'rgba(255,255,255,0.58)') {
      this.ripples.push({ x, y, r, maxR, color, t: 0, dur: 0.68 });
    }

    _spawnDrops(x, y, count = 8) {
      for (let i = 0; i < count; i++) {
        const a = rand(0, Math.PI * 2);
        const sp = rand(70, 210);
        this.particles.push({
          kind: 'drop',
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 45,
          r: rand(3.5, 6.5),
          color: '#e8faf6',
          t: 0,
          dur: rand(0.32, 0.58),
        });
      }
    }

    _spawnBurst(x, y, count, color, stars = false) {
      for (let i = 0; i < count; i++) {
        const a = rand(0, Math.PI * 2);
        const sp = rand(85, 290);
        this.particles.push({
          kind: stars && i % 2 === 0 ? 'star' : 'confetti',
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 30,
          r: rand(5, 10),
          rot: rand(0, Math.PI * 2),
          vrot: rand(-10, 10),
          color: i % 3 === 0 ? '#fff7d6' : color,
          t: 0,
          dur: rand(0.38, 0.72),
        });
      }
    }

    _addFloat(x, y, text, color = '#fff7d6', scale = 1) {
      let fy = clamp(y, 52, ARENA_H - 42);
      const fx = clamp(x, 95, ARENA_W - 95);
      // Stagger cleanly away from any recent nearby popup so text never overlaps!
      for (let i = 0; i < 4; i++) {
        const hit = this.floats.some((f) => f.t < 0.45 && Math.abs(f.x - fx) < 96 && Math.abs(f.y - fy) < 28);
        if (!hit) break;
        fy = Math.max(46, fy - 30);
      }
      this.floats.push({
        x: fx,
        y: fy,
        text, color, scale,
        t: 0,
        dur: 0.95,
      });
    }

    _addScore(pts) {
      const fever = this.streak >= FEVER_STREAK ? 2 : 1;
      const mult = 1 + Math.floor(this.streak / 3);
      const total = pts * mult * fever;
      this.score += total;
      this.elScore.classList.remove('pop');
      void this.elScore.offsetWidth;
      this.elScore.classList.add('pop');
      setTimeout(() => this.elScore.classList.remove('pop'), 130);
      return total;
    }

    _bumpStreak() {
      this.streak = this.feastTimer > 0 ? this.streak + 1 : 1;
      this.feastTimer = this._getFeastDuration();
      if (this.streak > this.maxStreak) this.maxStreak = this.streak;
      if (this.streak === FEVER_STREAK) {
        this._addFloat(this.frog.x, this.frog.y - 68, 'RIBBIT FEVER! ×2', '#ffe066', 1.32);
        this.flashAlpha = 0.22;
        this.flashColor = '#ffe066';
        this.audio.ribbit(1.3);
      }
    }

    _hurtFrog(reasonX = this.frog.x, reasonY = this.frog.y) {
      if (this.frog.invuln > 0 || this.mode !== 'playing') return;

      if (this.hatShield) {
        this.hatShield = false;
        this.frog.invuln = 1.25;
        this.audio.shieldBlock();
        this._spawnBurst(this.frog.x, this.frog.y - 22, 16, '#f0b636', true);
        this._addFloat(this.frog.x, this.frog.y - 52, 'HAT BLOCK!', '#f0b636', 1.2);
        this.shakeMag = 7;
        return;
      }

      this.hp -= 1;
      this.streak = 0;
      this.feastTimer = 0;
      this.frog.invuln = 1.6;
      this.frog.dizzyTimer = 0.85;
      this.frog.sqX = 1.35;
      this.frog.sqY = 0.68;
      this.shakeMag = 14;
      this.flashAlpha = 0.28;
      this.flashColor = '#f05d4e';
      this.audio.hurt();
      this._spawnBurst(reasonX, reasonY, 12, '#ff6a5b', false);
      this._syncHUD();

      if (this.hp <= 0) {
        this._triggerGameOver();
      }
    }

    _syncHUD() {
      this.elWaveLabel.textContent = `DAY ${this.day}`;
      this.elWaveCount.textContent = `${Math.min(this.dayProgress, this.dayGoal)}/${this.dayGoal}`;
      this.elWaveBar.style.width = `${clamp((this.dayProgress / this.dayGoal) * 100, 0, 100)}%`;
      this.elScore.textContent = String(this.score);

      // Hearts
      this.elHearts.innerHTML = '';
      for (let i = 0; i < this.maxHp; i++) {
        const s = document.createElement('span');
        s.className = `heart ${i < this.hp ? 'full' : 'empty'}`;
        this.elHearts.appendChild(s);
      }

      // Active perk chips
      this.elPerkIcons.innerHTML = '';
      for (const pk of PERK_POOL) {
        const n = this._perkCount(pk.id);
        if (n > 0) {
          const chip = document.createElement('span');
          chip.className = 'perk-chip';
          chip.title = `${pk.name} ×${n}`;
          chip.innerHTML = pk.icon;
          this.elPerkIcons.appendChild(chip);
        }
      }

      // Streak badge
      if (this.streak >= 2 && this.feastTimer > 0) {
        this.elStreakWrap.classList.remove('hidden');
        const fever = this.streak >= FEVER_STREAK;
        this.elStreakWrap.classList.toggle('fever', fever);
        this.elStreakText.textContent = fever ? `×${this.streak} FEVER` : `×${this.streak}`;
        this.elStreakBar.style.transform = `scaleX(${clamp(this.feastTimer / this._getFeastDuration(), 0, 1)})`;
      } else {
        this.elStreakWrap.classList.add('hidden');
      }
    }

    // -----------------------------------------------------------------------
    // SIMULATION UPDATE
    // -----------------------------------------------------------------------
    _loop(ts) {
      const rawDt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      this._update(rawDt);
      this._render();
      requestAnimationFrame((next) => this._loop(next));
    }

    _update(rawDt) {
      this.time += rawDt;

      // Always animate cozy pond background!
      this._updateAmbient(rawDt);

      if (this.platformPaused || this.mode === 'paused' || this.mode === 'perks') return;

      this.shakeMag = Math.max(0, this.shakeMag - rawDt * 42);
      this.flashAlpha = Math.max(0, this.flashAlpha - rawDt * 1.4);

      if (this.hitstop > 0) {
        this.hitstop = Math.max(0, this.hitstop - rawDt);
        return;
      }

      // Update lilypad spring bounce physics
      for (const pd of this.pads) {
        pd.vbounce += -pd.bounce * 88 * rawDt;
        pd.vbounce *= Math.pow(0.02, rawDt);
        pd.bounce += pd.vbounce * rawDt;

        if (pd.submerged) {
          pd.regrow -= rawDt;
          if (pd.regrow <= 0) {
            pd.submerged = false;
            pd.sink = 0;
            pd.vbounce = 6;
            this._addRipple(pd.x, pd.y, 12, pd.r * 1.3);
          }
        }
      }

      // Update effects
      this.ripples = this.ripples.filter((r) => { r.t += rawDt; return r.t < r.dur; });
      this.particles = this.particles.filter((p) => {
        p.t += rawDt;
        p.x += p.vx * rawDt;
        p.y += p.vy * rawDt;
        if (p.kind === 'drop') p.vy += 420 * rawDt;
        else { p.vx *= Math.pow(0.18, rawDt); p.vy *= Math.pow(0.18, rawDt); }
        if (p.vrot) p.rot += p.vrot * rawDt;
        return p.t < p.dur;
      });
      this.floats = this.floats.filter((f) => { f.t += rawDt; f.y -= 34 * rawDt; return f.t < f.dur; });

      this._updateFrog(rawDt);
      this._updateTongues(rawDt);
      this._updateCritters(rawDt);

      // Gentle Title Screen demo snaps!
      if (this.mode === 'title') {
        this.titleDemoTimer -= rawDt;
        if (this.titleDemoTimer <= 0 && this.critters.length > 0) {
          const bug = this.critters[0];
          if (bug) {
            this.frog.lookAngle = Math.atan2(bug.y - this.frog.y, bug.x - this.frog.x);
            this._snapTongue(bug.x, bug.y);
          }
          this.titleDemoTimer = rand(3.2, 5.0);
        }
        if (this.critters.length < 4) this._spawnBug(null, true);
        return;
      }

      if (this.mode !== 'playing') return;

      // Feast timer & cheerful Fever marimba pulse
      if (this.feastTimer > 0) {
        this.feastTimer = Math.max(0, this.feastTimer - rawDt);
        if (this.feastTimer <= 0) this.streak = 0;
        if (this.streak >= FEVER_STREAK) {
          this.feverBeatTimer -= rawDt;
          if (this.feverBeatTimer <= 0) {
            this.audio.feverTick();
            this.feverBeatTimer = 0.22;
          }
        }
        this._syncHUD();
      }

      // Cracked fragile pad sinking
      const currPad = this.pads[this.frog.padId];
      if (!this.frog.hopping && currPad && currPad.fragile && !currPad.submerged) {
        currPad.sink += rawDt * 0.34;
        if (Math.random() < rawDt * 4) this._addRipple(currPad.x, currPad.y, currPad.r * 0.6, currPad.r * 1.15);
        if (currPad.sink >= 1) {
          currPad.submerged = true;
          currPad.regrow = 5.5;
          this.audio.splash(1.2);
          this._spawnDrops(currPad.x, currPad.y, 12);
          this._hopSafest();
        }
      } else {
        for (const pd of this.pads) {
          if (pd.fragile && !pd.submerged && pd.sink > 0) pd.sink = Math.max(0, pd.sink - rawDt * 0.25);
        }
      }

      this._updateTurtles(rawDt);
      this._updatePike(rawDt);
      this._updateGoldenKoi(rawDt);

      // Spawners
      this.bugTimer -= rawDt;
      if (this.bugTimer <= 0) {
        this._spawnBug();
        this.bugTimer = Math.max(0.85, rand(1.3, 2.15) - this.day * 0.08);
      }

      this.waspTimer -= rawDt;
      if (this.waspTimer <= 0) {
        this._spawnWasp();
        this.waspTimer = Math.max(2.6, rand(4.5, 6.5) - this.day * 0.32);
      }

      if (this.day >= 2) {
        this.turtleTimer -= rawDt;
        if (this.turtleTimer <= 0) {
          this._spawnTurtle();
          this.turtleTimer = Math.max(7.5, rand(11, 15) - this.day * 0.6);
        }
      }

      this.pikeTimer -= rawDt;
      if (this.pikeTimer <= 0 && !this.pike) {
        this._spawnPike();
        this.pikeTimer = Math.max(4.8, rand(7.0, 9.8) - this.day * 0.35);
      }

      this.koiJumpTimer -= rawDt;
      if (this.koiJumpTimer <= 0) {
        this._spawnGoldenKoi();
        this.koiJumpTimer = rand(14, 21);
      }
    }

    _updateAmbient(dt) {
      // Smoothly swimming underwater koi
      for (const k of this.koiList) {
        k.phase += dt * 4.2;
        k.turnTimer -= dt;
        if (k.turnTimer <= 0) {
          k.targetAngle = k.angle + rand(-1.2, 1.2);
          k.turnTimer = rand(1.8, 4.2);
        }
        // Steer softly back toward pond center if near edge
        if (k.x < 90 || k.x > ARENA_W - 90 || k.y < 80 || k.y > ARENA_H - 80) {
          k.targetAngle = Math.atan2(ARENA_H * 0.5 - k.y, ARENA_W * 0.5 - k.x);
        }
        let diff = k.targetAngle - k.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        k.angle += clamp(diff, -dt * 1.3, dt * 1.3);
        k.x += Math.cos(k.angle) * k.speed * dt;
        k.y += Math.sin(k.angle) * k.speed * dt;
      }

      for (const pt of this.petals) {
        pt.x += pt.vx * dt;
        pt.y += (pt.vy + Math.sin(this.time + pt.rot) * 4) * dt;
        pt.rot += pt.vrot * dt;
        if (pt.x > ARENA_W + 20) pt.x = -20;
        if (pt.y > ARENA_H + 20) pt.y = -20;
        if (pt.y < -20) pt.y = ARENA_H + 20;
      }

      if (Math.random() < dt * 2.2) {
        this.bubbles.push({ x: rand(60, ARENA_W - 60), y: rand(60, ARENA_H - 60), r: rand(2, 5), t: 0, dur: 1.8 });
      }
      this.bubbles = this.bubbles.filter((b) => { b.t += dt; return b.t < b.dur; });
    }

    _updateFrog(dt) {
      const f = this.frog;
      if (f.invuln > 0) f.invuln = Math.max(0, f.invuln - dt);
      if (f.happyTimer > 0) f.happyTimer = Math.max(0, f.happyTimer - dt);
      if (f.cheekTimer > 0) f.cheekTimer = Math.max(0, f.cheekTimer - dt);
      if (f.dizzyTimer > 0) f.dizzyTimer = Math.max(0, f.dizzyTimer - dt);
      if (f.snapSquint > 0) f.snapSquint = Math.max(0, f.snapSquint - dt);

      // Squash-stretch spring recovery
      f.sqX = lerp(f.sqX, 1, Math.min(1, dt * 14));
      f.sqY = lerp(f.sqY, 1, Math.min(1, dt * 14));

      // Blinking
      if (f.blinking > 0) f.blinking = Math.max(0, f.blinking - dt);
      else {
        f.blinkTimer -= dt;
        if (f.blinkTimer <= 0) {
          f.blinking = 0.13;
          f.blinkTimer = rand(2.3, 4.4);
        }
      }

      // Throat pouch puff
      f.puffTimer -= dt;
      if (f.puffTimer <= 0) {
        f.puff = 1;
        f.puffTimer = rand(2.6, 5.0);
      }
      f.puff = Math.max(0, f.puff - dt * 2.4);

      // Look smoothly toward mouse cursor
      if (this.mouse.active && this.tongues.length === 0) {
        const ang = Math.atan2(this.mouse.y - f.y, this.mouse.x - f.x);
        let diff = ang - f.lookAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        f.lookAngle += diff * Math.min(1, dt * 11);
      }

      // Parabolic hop across lilypads!
      if (f.hopping) {
        f.hopT += dt / f.hopDur;
        const t = clamp(f.hopT, 0, 1);
        f.x = lerp(f.fromX, f.toX, t);
        f.y = lerp(f.fromY, f.toY, t);
        f.jumpHeight = Math.sin(t * Math.PI) * 62;
        if (t >= 1) {
          f.hopping = false;
          f.jumpHeight = 0;
          f.padId = f.toPadId;
          f.sqX = 1.32;
          f.sqY = 0.72;
          const lp = this.pads[f.padId];
          if (lp) {
            lp.vbounce = -9.5;
            this._addRipple(lp.x, lp.y, lp.r * 0.5, lp.r * 1.65, 'rgba(255,255,255,0.78)');
          }
          this.audio.splash(0.85);
          this._spawnDrops(f.x, f.y, 9);

          // Check Spring Ankles Frog-Slam onto nearby Snap-Turtle!
          if (this._perkCount('boots') > 0) {
            for (const tur of this.turtles) {
              if (!tur.flipped && dist(f.x, f.y, tur.x, tur.y) < 88) {
                this._flipTurtle(tur, 'SLAM!');
              }
            }
          }
        }
      } else {
        const pd = this.pads[f.padId];
        if (pd) {
          f.x = pd.x;
          f.y = pd.y + Math.sin(this.time * 2.2 + pd.phase) * 2.6 + pd.bounce * 2.2;
        }
      }

      // Dynamic fluttering red hat ribbon chain
      const anchorX = f.x - Math.cos(f.lookAngle) * 14;
      const anchorY = f.y - 22 - f.jumpHeight - Math.sin(f.lookAngle) * 6;
      f.ribbon[0].x = anchorX;
      f.ribbon[0].y = anchorY;
      for (let i = 1; i < f.ribbon.length; i++) {
        const prev = f.ribbon[i - 1];
        const curr = f.ribbon[i];
        // Breeze flutters gently left/right
        curr.x += Math.sin(this.time * 5 + i) * 18 * dt;
        curr.y += (24 + (f.hopping ? -20 : 8)) * dt;
        const dx = curr.x - prev.x;
        const dy = curr.y - prev.y;
        const d = Math.hypot(dx, dy) || 1;
        const seg = 9;
        curr.x = prev.x + (dx / d) * seg;
        curr.y = prev.y + (dy / d) * seg;
      }
    }

    _updateTongues(dt) {
      const f = this.frog;
      const mouthX = f.x + Math.cos(f.lookAngle) * 16;
      const mouthY = f.y - f.jumpHeight + Math.sin(f.lookAngle) * 10 - 6;
      const wokBonus = this._perkCount('wok') > 0 ? 18 : 0;

      for (const tg of this.tongues) {
        if (tg.phase === 'out') {
          tg.len += tg.speedOut * dt;
          if (tg.len >= tg.maxLen) {
            tg.len = tg.maxLen;
            tg.phase = 'in';
          }
        } else {
          tg.len -= tg.speedIn * dt;
        }

        tg.tipX = mouthX + Math.cos(tg.angle) * tg.len;
        tg.tipY = mouthY + Math.sin(tg.angle) * tg.len;

        // Check collisions with critters!
        for (const c of this.critters) {
          if (c.caught || c.parried) continue;
          const hitR = c.type === 'wasp' ? c.r + 22 + wokBonus : c.r + 22;
          if (dist(tg.tipX, tg.tipY, c.x, c.y) <= hitR) {
            if (c.type === 'wasp') {
              this._parryWasp(c, tg.angle);
              tg.phase = 'in';
            } else {
              c.caught = true;
              tg.caught.push(c);
              this._spawnDrops(c.x, c.y, 4);
              this._addRipple(c.x, c.y, 6, 36, 'rgba(255,236,160,0.65)');
            }
          }
        }

        // Check Golden Koi jackpot snatch!
        if (this.goldenKoi && !this.goldenKoi.caught) {
          if (dist(tg.tipX, tg.tipY, this.goldenKoi.x, this.goldenKoi.y) < 42) {
            this.goldenKoi.caught = true;
            tg.caught.push(this.goldenKoi);
            tg.phase = 'in';
            this.audio.parry();
            this._spawnBurst(this.goldenKoi.x, this.goldenKoi.y, 16, '#ffd24c', true);
          }
        }

        // Tongue shoves/flips Snapping Turtles back slightly!
        for (const tur of this.turtles) {
          if (tur.flipped) continue;
          if (dist(tg.tipX, tg.tipY, tur.x, tur.y) < tur.r + 14) {
            tur.vx += Math.cos(tg.angle) * 240;
            tur.vy += Math.sin(tg.angle) * 240;
            tg.phase = 'in';
            this.audio.splash(0.8);
            this._spawnDrops(tur.x, tur.y, 8);
          }
        }

        // Pull caught snacks straight along tip!
        for (const c of tg.caught) {
          c.x = tg.tipX;
          c.y = tg.tipY;
        }

        if (tg.phase === 'in' && tg.len <= 12) {
          // Swallow caught snacks!
          if (tg.caught.length > 0) {
            let totalPts = 0;
            let gotGolden = false;
            for (const c of tg.caught) {
              if (c.type === 'koi') {
                gotGolden = true;
                this.goldenKoi = null;
                this._bumpStreak();
                totalPts += this._addScore(600);
                this.bugsGulped += 1;
                this.dayProgress += 2;
                this._addFloat(f.x, f.y - 60, 'KOI JACKPOT! +600', '#ffe066', 1.38);
                this._spawnBurst(f.x, f.y - 16, 22, '#ffd24c', true);
              } else {
                this.critters = this.critters.filter((x) => x.id !== c.id);
                if (this.mode === 'playing') {
                  this._bumpStreak();
                  totalPts += this._addScore(c.pts);
                  this.bugsGulped += 1;
                  this.dayProgress += c.type === 'firefly' ? 2 : 1;
                  if (c.type === 'firefly') gotGolden = true;
                }
              }
            }

            f.cheekTimer = 0.28;
            f.happyTimer = 0.45;
            f.sqX = 1.28;
            f.sqY = 0.78;
            this.didEatOnce = true;
            if (this.didEatOnce && this.didHopOnce) this.elHint.classList.add('fade');

            this.audio.gulp(Math.max(1, this.streak), gotGolden);
            if (this.mode === 'playing') {
              const label = tg.caught.length >= 2 ? `GULP ×${tg.caught.length}! +${totalPts}` : `+${totalPts}`;
              this._addFloat(f.x, f.y - 42, label, gotGolden ? '#ffe066' : '#fff8e0', tg.caught.length >= 2 ? 1.25 : 1.0);
              this._syncHUD();
              if (this.dayProgress >= this.dayGoal && this.mode === 'playing') {
                this._triggerDayClear();
              }
            }
          }
          tg.done = true;
        }
      }

      this.tongues = this.tongues.filter((tg) => !tg.done);
    }

    _parryWasp(w, tongueAngle) {
      w.parried = true;
      w.spin = 0;
      this.hitstop = 0.075;
      this.shakeMag = 10;
      this.flashAlpha = 0.2;
      this.flashColor = '#ffe478';
      this.parries += 1;
      this._bumpStreak();
      this.frog.happyTimer = 0.6;
      this.audio.parry();

      // Home onto nearest unflipped Turtle, else nearest Wasp, else blast straight along tongue!
      let target = null, bestD = 520;
      for (const tur of this.turtles) {
        if (tur.flipped) continue;
        const d = dist(w.x, w.y, tur.x, tur.y);
        if (d < bestD) { bestD = d; target = tur; }
      }
      if (!target) {
        for (const other of this.critters) {
          if (other.id === w.id || other.caught || other.parried || other.type !== 'wasp') continue;
          const d = dist(w.x, w.y, other.x, other.y);
          if (d < bestD) { bestD = d; target = other; }
        }
      }
      const ang = target ? Math.atan2(target.y - w.y, target.x - w.x) : tongueAngle;
      w.vx = Math.cos(ang) * 760;
      w.vy = Math.sin(ang) * 760;
      w.life = 1.6;

      const pts = this._addScore(250);
      this._addFloat(w.x, w.y - 26, `PARRY! +${pts}`, '#ffe066', 1.24);
      this._spawnBurst(w.x, w.y, 14, '#ffe066', true);
      this._addRipple(w.x, w.y, 10, 72, 'rgba(255,224,102,0.85)');

      // Wok Lid Parry perk sends a big knockback shockwave!
      if (this._perkCount('wok') > 0) {
        this._addRipple(w.x, w.y, 16, 155, 'rgba(255,150,70,0.9)');
        for (const other of this.critters) {
          if (other.id === w.id || other.caught || other.parried || other.type !== 'wasp') continue;
          if (dist(w.x, w.y, other.x, other.y) < 155) {
            this._flipKillCritter(other, '#ff9a3d');
          }
        }
      }
      this._syncHUD();
    }

    _flipKillCritter(c, color) {
      this._spawnBurst(c.x, c.y, 14, color, true);
      const pts = this._addScore(400);
      this.dayProgress += 1;
      this._addFloat(c.x, c.y - 24, `HOME RUN! +${pts}`, '#ff9f43', 1.3);
      this.audio.homeRun();
      c.life = 0;
    }

    _flipTurtle(tur, label = 'FLIPPED!') {
      tur.flipped = true;
      tur.flipT = 0;
      const pts = this._addScore(400);
      this.dayProgress += 2;
      this.shakeMag = 11;
      this.audio.homeRun();
      this._spawnBurst(tur.x, tur.y, 18, '#7ad66f', true);
      this._addRipple(tur.x, tur.y, 16, 105, 'rgba(255,245,190,0.85)');
      this._addFloat(tur.x, tur.y - 32, `${label} +${pts}`, '#ffe066', 1.3);
      this._syncHUD();
      if (this.dayProgress >= this.dayGoal && this.mode === 'playing') this._triggerDayClear();
    }

    _updateCritters(dt) {
      const f = this.frog;
      for (const c of this.critters) {
        c.wingPh += dt * (c.type === 'dragonfly' ? 48 : 34);
        if (c.caught) continue;

        if (c.parried) {
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.spin += dt * 22;
          c.life -= dt;
          // Collide with Turtles!
          for (const tur of this.turtles) {
            if (!tur.flipped && dist(c.x, c.y, tur.x, tur.y) < tur.r + c.r + 12) {
              this._flipTurtle(tur, 'STRIKE!');
              c.life = 0;
            }
          }
          // Collide with other Wasps!
          for (const other of this.critters) {
            if (other.id === c.id || other.caught || other.parried || other.life <= 0) continue;
            if (other.type === 'wasp' && dist(c.x, c.y, other.x, other.y) < 38) {
              this._flipKillCritter(other, '#ff6a5b');
              c.life = 0;
            }
          }
          continue;
        }

        c.life -= dt;

        if (c.type === 'wasp') {
          c.timer -= dt;
          if (c.state === 'enter') {
            c.x = lerp(c.x, c.tx, Math.min(1, dt * 2.5));
            c.y = lerp(c.y, c.ty, Math.min(1, dt * 2.5));
            if (c.timer <= 0) { c.state = 'hover'; c.timer = rand(0.9, 1.5); }
          } else if (c.state === 'hover') {
            c.vx *= Math.pow(0.08, dt);
            c.vy *= Math.pow(0.08, dt);
            c.x += c.vx * dt;
            c.y += c.vy * dt + Math.sin(this.time * 5 + c.id) * 18 * dt;
            if (c.timer <= 0) {
              c.state = 'aim';
              c.timer = 0.85;
              c.chargeAng = Math.atan2(f.y - c.y, f.x - c.x);
            }
          } else if (c.state === 'aim') {
            c.chargeAng = lerp(c.chargeAng, Math.atan2(f.y - c.y, f.x - c.x), dt * 3);
            c.x += Math.sin(this.time * 60) * 1.4;
            if (c.timer <= 0) {
              c.state = 'charge';
              c.timer = 0.9;
              const spd = 430 + Math.min(this.day * 22, 160);
              c.vx = Math.cos(c.chargeAng) * spd;
              c.vy = Math.sin(c.chargeAng) * spd;
            }
          } else if (c.state === 'charge') {
            c.x += c.vx * dt;
            c.y += c.vy * dt;
            if (dist(c.x, c.y, f.x, f.y - f.jumpHeight) < 34 && f.jumpHeight < 28) {
              this._hurtFrog(c.x, c.y);
              c.state = 'hover';
              c.timer = 1.6;
              c.vx = -c.vx * 0.4;
              c.vy = -c.vy * 0.4;
            }
            if (c.timer <= 0 || c.x < -40 || c.x > ARENA_W + 40 || c.y < -40 || c.y > ARENA_H + 40) {
              c.state = 'enter';
              c.timer = 1.3;
              c.tx = rand(120, ARENA_W - 120);
              c.ty = rand(100, ARENA_H - 140);
            }
          }
          continue;
        }

        // Friendly snack critters flutter gracefully between spots!
        c.hoverT -= dt;
        if (c.hoverT <= 0 || dist(c.x, c.y, c.tx, c.ty) < 28) {
          c.tx = rand(110, ARENA_W - 110);
          c.ty = rand(100, ARENA_H - 120);
          c.hoverT = rand(1.8, 3.6);
        }
        const spd = c.type === 'dragonfly' ? 118 : c.type === 'firefly' ? 92 : 76;
        const dx = c.tx - c.x, dy = c.ty - c.y;
        const d = Math.hypot(dx, dy) || 1;
        c.vx = lerp(c.vx, (dx / d) * spd, dt * 3.0);
        c.vy = lerp(c.vy, (dy / d) * spd, dt * 3.0);
        c.x += c.vx * dt;
        c.y += c.vy * dt + Math.sin(this.time * 4 + c.id) * 14 * dt;
      }

      this.critters = this.critters.filter((c) => c.caught || c.life > 0);
    }

    _updateTurtles(dt) {
      const f = this.frog;
      for (const tur of this.turtles) {
        tur.swimPh += dt * 5.2;
        if (tur.flipped) {
          tur.flipT += dt;
          tur.y -= 20 * dt;
          continue;
        }
        const dx = f.x - tur.x, dy = f.y - tur.y;
        const d = Math.hypot(dx, dy) || 1;
        const spd = 48 + Math.min(this.day * 5, 34);
        tur.vx = lerp(tur.vx, (dx / d) * spd, dt * 2.2);
        tur.vy = lerp(tur.vy, (dy / d) * spd, dt * 2.2);
        tur.x += tur.vx * dt;
        tur.y += tur.vy * dt;
        tur.angle = Math.atan2(tur.vy, tur.vx);

        if (Math.random() < dt * 1.4) {
          this._addRipple(tur.x, tur.y, 14, 48, 'rgba(255,255,255,0.35)');
        }
        // Chomp Bento if touching!
        if (!f.hopping && dist(tur.x, tur.y, f.x, f.y) < tur.r + 22) {
          this._hurtFrog(tur.x, tur.y);
          tur.vx = -(dx / d) * 150;
          tur.vy = -(dy / d) * 150;
        }
      }
      this.turtles = this.turtles.filter((tur) => !tur.flipped || tur.flipT < 1.15);
    }

    _updatePike(dt) {
      const pk = this.pike;
      if (!pk) return;
      pk.t += dt;

      if (pk.phase === 'warn') {
        pk.bubbleTick -= dt;
        if (pk.bubbleTick <= 0) {
          this._addRipple(pk.x + rand(-22, 22), pk.y + rand(-18, 18), 6, 36, 'rgba(255,255,255,0.72)');
          this.audio.pikeBubble();
          pk.bubbleTick = 0.28;
        }
        if (pk.t >= pk.warnDur) {
          pk.phase = 'breach';
          pk.t = 0;
          pk.didChomp = false;
          this.audio.pikeChomp();
          this.shakeMag = 12;
          this._addRipple(pk.x, pk.y, 26, 155, 'rgba(255,255,255,0.92)');
          this._spawnDrops(pk.x, pk.y, 20);
          const pd = this.pads[pk.padId];
          if (pd) pd.vbounce = -13;

          // Hurt Bento if still sitting on that lilypad!
          const hitFrog = !this.frog.hopping && this.frog.padId === pk.padId;
          if (hitFrog) {
            this._hurtFrog(pk.x, pk.y);
          }

          // Bait bonus: only award if Bento dodged the eruption!
          let baited = 0;
          for (const c of this.critters) {
            if (!c.caught && !c.parried && dist(c.x, c.y, pk.x, pk.y) < 72) {
              c.life = 0;
              baited++;
            }
          }
          if (baited > 0 && !hitFrog) {
            const pts = this._addScore(300 * baited);
            this._addFloat(pk.x, pk.y - 68, `BAITED! +${pts}`, '#ffe066', 1.25);
          }
        }
      } else if (pk.phase === 'breach') {
        if (pk.t >= 0.42) {
          pk.phase = 'sink';
          pk.t = 0;
        }
      } else if (pk.phase === 'sink') {
        if (pk.t >= 0.35) this.pike = null;
      }
    }

    _updateGoldenKoi(dt) {
      const k = this.goldenKoi;
      if (!k || k.caught) return;
      k.t += dt / k.dur;
      const t = clamp(k.t, 0, 1);
      k.x = lerp(k.startX, k.endX, t);
      k.y = k.baseY - Math.sin(t * Math.PI) * 160;
      if (t >= 1) {
        this._addRipple(k.x, k.baseY, 18, 92, 'rgba(255,228,130,0.85)');
        this.audio.splash(1.0);
        this.goldenKoi = null;
      }
    }

    // -----------------------------------------------------------------------
    // RENDERING: PAINTERLY LIVING KOI POND
    // -----------------------------------------------------------------------
    _render() {
      const ctx = this.ctx;
      const pal = DAY_PALETTES[(this.day - 1) % DAY_PALETTES.length];
      ctx.save();
      ctx.scale(this.dpr, this.dpr);

      // 1. Deep full-bleed pond water gradient
      const wg = ctx.createLinearGradient(0, 0, 0, this.vh);
      wg.addColorStop(0, pal.top);
      wg.addColorStop(0.55, pal.mid);
      wg.addColorStop(1, pal.bot);
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, this.vw, this.vh);

      // Caustic sunlit bands sweeping lazily across pond
      ctx.save();
      ctx.fillStyle = pal.caustic;
      for (let i = 0; i < 6; i++) {
        const bx = ((this.time * 18 + i * 260) % (this.vw + 340)) - 170;
        const by = this.vh * (0.14 + (i % 3) * 0.3) + Math.sin(this.time * 0.7 + i) * 32;
        ctx.beginPath();
        ctx.ellipse(bx, by, 140 + (i % 2) * 50, 34, -0.18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Arena transform with crisp impact shake
      const sx = this.shakeMag > 0.2 ? Math.sin(this.time * 92) * this.shakeMag : 0;
      const sy = this.shakeMag > 0.2 ? Math.cos(this.time * 84) * this.shakeMag * 0.8 : 0;
      ctx.save();
      ctx.translate(this.ox + sx, this.oy + sy);
      ctx.scale(this.scale, this.scale);

      // 2. Underwater layer: Koi & rising bubbles
      this._renderKoiList(ctx);
      for (const b of this.bubbles) {
        const p = b.t / b.dur;
        ctx.save();
        ctx.strokeStyle = 'rgba(220, 250, 245, 0.36)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(b.x, b.y - p * 18, b.r * (0.7 + p * 0.5), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Soft translucent water veil so foreground lilypads & Bento pop crisply!
      ctx.fillStyle = 'rgba(18, 72, 72, 0.16)';
      ctx.fillRect(-300, -300, ARENA_W + 600, ARENA_H + 600);

      // 3. Pike underwater shadow & warning ring
      if (this.pike) this._renderPikeUnder(ctx, this.pike);

      // 4. Water foam ripples
      for (const r of this.ripples) {
        const p = r.t / r.dur;
        ctx.save();
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = (1 - p) * 0.8;
        ctx.lineWidth = lerp(4, 1.2, p);
        ctx.beginPath();
        ctx.arc(r.x, r.y, lerp(r.r, r.maxR, easeOutCubic(p)), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 5. Floating petals
      for (const pt of this.petals) {
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.fillStyle = '#f8c5cc';
        ctx.strokeStyle = 'rgba(140, 75, 85, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size, pt.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // 6. Sculpted Lilypads
      for (const pd of this.pads) {
        this._renderLilypad(ctx, pd);
      }

      // 7. Snapping Turtles on surface
      for (const tur of this.turtles) {
        this._renderTurtle(ctx, tur);
      }

      // 8. Aim indicator (clean subtle lock ring on hovered bug/wasp or dotted hop arc!)
      if (this.mode === 'playing' && this.mouse.active) {
        this._renderAimReticle(ctx);
      }

      // 9. Sticky elastic tongues
      this._renderTongues(ctx);

      // 10. Bento the Frog!
      this._renderFrog(ctx);

      // 11. Pike erupting jaws (in front of lilypad!)
      if (this.pike && (this.pike.phase === 'breach' || this.pike.phase === 'sink')) {
        this._renderPikeJaws(ctx, this.pike);
      }

      // 12. Critters & Golden Koi
      if (this.goldenKoi) this._renderGoldenKoi(ctx, this.goldenKoi);
      for (const c of this.critters) {
        this._renderCritter(ctx, c);
      }

      // 13. Twilight lanterns & fireflies inside arena
      if (pal.lanterns) this._renderLanterns(ctx);

      // 14. Splash droplets, stars & floating comic text
      this._renderEffects(ctx);

      ctx.restore();

      // Viewport-anchored mossy pond bank stones & swaying cattails (always hug real corners!)
      this._renderEdgeBank(ctx);

      // Slanting warm sunlight shafts (day) or glowing fireflies (twilight)
      ctx.save();
      ctx.fillStyle = pal.beam;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        const bx = this.vw * (0.12 + i * 0.34);
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + 160, 0);
        ctx.lineTo(bx - 60, this.vh);
        ctx.lineTo(bx - 210, this.vh);
        ctx.closePath();
        ctx.fill();
      }
      if (pal.ambient) {
        ctx.fillStyle = pal.ambient;
        ctx.fillRect(0, 0, this.vw, this.vh);
      }
      ctx.restore();

      // Impact screen flash
      if (this.flashAlpha > 0.01) {
        ctx.save();
        ctx.fillStyle = this.flashColor;
        ctx.globalAlpha = this.flashAlpha;
        ctx.fillRect(0, 0, this.vw, this.vh);
        ctx.restore();
      }

      ctx.restore();
    }

    _renderKoiList(ctx) {
      for (const k of this.koiList) {
        ctx.save();
        ctx.translate(k.x, k.y);
        ctx.rotate(k.angle);
        ctx.scale(k.size, k.size);
        ctx.globalAlpha = 0.68;

        // Animated undulating spine!
        const sw = (i) => Math.sin(k.phase - i * 0.8) * (2.5 + i * 2.2);

        // Soft flowing pectoral fins
        ctx.fillStyle = k.pal.fin;
        ctx.beginPath();
        ctx.ellipse(2, -13, 12, 6, -0.5, 0, Math.PI * 2);
        ctx.ellipse(2, 13, 12, 6, 0.5, 0, Math.PI * 2);
        ctx.fill();

        // Tail fin
        const ty = sw(4);
        ctx.beginPath();
        ctx.moveTo(-24, sw(3));
        ctx.quadraticCurveTo(-36, ty - 11, -40, ty - 12);
        ctx.quadraticCurveTo(-34, ty, -40, ty + 12);
        ctx.quadraticCurveTo(-36, ty + 11, -24, sw(3));
        ctx.fill();

        // Tapering body segments
        const radii = [12, 11, 8.5, 6, 3.8];
        const xs = [12, 2, -8, -17, -25];
        ctx.fillStyle = k.pal.body;
        for (let i = radii.length - 1; i >= 0; i--) {
          ctx.beginPath();
          ctx.arc(xs[i], sw(i * 0.8), radii[i], 0, Math.PI * 2);
          ctx.fill();
        }
        // Signature koi spot patches
        ctx.fillStyle = k.pal.spots;
        ctx.beginPath();
        ctx.arc(9, sw(0.2) - 2, 5.5, 0, Math.PI * 2);
        ctx.arc(-5, sw(1.2) + 2, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }

    _renderLilypad(ctx, pd) {
      if (pd.submerged) return;
      const bob = Math.sin(this.time * 2.2 + pd.phase) * 2.6 + pd.bounce * 2.2;
      const shrink = 1 - pd.sink * 0.25;
      const isActive = !this.frog.hopping && this.frog.padId === pd.id;

      ctx.save();
      ctx.translate(pd.x, pd.y + bob);
      ctx.scale(shrink, shrink);
      if (pd.fragile && pd.sink > 0.05) {
        ctx.translate(Math.sin(this.time * 38) * pd.sink * 3.5, 0);
      }
      ctx.rotate(pd.rot);

      // Soft underwater cast shadow
      ctx.fillStyle = 'rgba(10, 32, 34, 0.34)';
      ctx.beginPath();
      ctx.ellipse(4, 10, pd.r * 1.01, pd.r * 0.94, 0, 0.24, Math.PI * 2 - 0.24);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();

      // Main sculpted pad leaf
      const g = ctx.createRadialGradient(-pd.r * 0.22, -pd.r * 0.22, 6, 0, 0, pd.r);
      if (pd.fragile) {
        g.addColorStop(0, '#c6b458');
        g.addColorStop(0.65, '#8f9a42');
        g.addColorStop(1, '#63712e');
      } else {
        g.addColorStop(0, '#78c258');
        g.addColorStop(0.65, '#4c9e47');
        g.addColorStop(1, '#2f7236');
      }
      ctx.fillStyle = g;
      ctx.strokeStyle = INK;
      ctx.lineWidth = isActive ? 3.5 : 2.8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, pd.r, 0.28, Math.PI * 2 - 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Radiating painted veins
      ctx.strokeStyle = pd.fragile ? 'rgba(65, 58, 22, 0.32)' : 'rgba(26, 70, 30, 0.32)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 9; i++) {
        const a = 0.65 + (i / 8) * (Math.PI * 2 - 1.3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * pd.r * 0.82, Math.sin(a) * pd.r * 0.82);
        ctx.stroke();
      }

      // Glossy dewdrops
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(-pd.r * 0.42, -pd.r * 0.28, 3.5, 0, Math.PI * 2);
      ctx.arc(pd.r * 0.16, -pd.r * 0.52, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Tiny blooming pink lotus on center hero pad!
      if (pd.blossom) {
        ctx.save();
        ctx.translate(-pd.r * 0.52, -pd.r * 0.44);
        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3);
          ctx.fillStyle = i % 2 === 0 ? '#f9b3c4' : '#f489a6';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(0, -7, 4.5, 7, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#f7ca44';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Crack marks on fragile autumn pad
      if (pd.fragile) {
        ctx.strokeStyle = '#4a3219';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-14, -22);
        ctx.lineTo(-8, -38);
        ctx.moveTo(-14, -22);
        ctx.lineTo(-28, -24);
        ctx.stroke();
      }

      ctx.restore();
    }

    _renderFrog(ctx) {
      const f = this.frog;
      const fever = this.streak >= FEVER_STREAK;
      const pikeDanger = this.pike && this.pike.phase === 'warn' && this.pike.padId === f.padId;

      // Ground water shadow right beneath parabolic arc
      ctx.save();
      const shadowScale = clamp(1 - f.jumpHeight / 130, 0.45, 1);
      ctx.fillStyle = 'rgba(10, 32, 34, 0.36)';
      ctx.beginPath();
      ctx.ellipse(f.x + 2, f.y + 8, 30 * shadowScale, 19 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Fluttering red hat ribbon (behind body)
      ctx.save();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(f.ribbon[0].x, f.ribbon[0].y);
      ctx.lineTo(f.ribbon[1].x, f.ribbon[1].y);
      ctx.lineTo(f.ribbon[2].x, f.ribbon[2].y);
      ctx.stroke();
      ctx.strokeStyle = '#e04838';
      ctx.lineWidth = 4.5;
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(f.x, f.y - f.jumpHeight);
      if (f.invuln > 0 && Math.floor(this.time * 16) % 2 === 0) ctx.globalAlpha = 0.48;

      // Fever golden aura ring!
      if (fever) {
        ctx.save();
        ctx.strokeStyle = '#ffe066';
        ctx.globalAlpha = 0.55 + Math.sin(this.time * 12) * 0.25;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, -4, 42 + Math.sin(this.time * 10) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.scale(f.sqX, f.sqY);

      // Webbed Hind Legs (kick dramatically when hopping!)
      const legKick = f.hopping ? 16 : 0;
      ctx.fillStyle = '#4e963d';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.translate(side * 22, 6 + legKick * 0.5);
        ctx.rotate(side * (f.hopping ? 0.55 : 0.25));
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 16 + legKick * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      // Breathing Vocal-Sac Throat Pouch
      const puffAmt = f.puff * 8 + (f.cheekTimer > 0 ? 7 : 0);
      if (puffAmt > 0.5) {
        ctx.fillStyle = '#fcf0be';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(0, 10, 18 + puffAmt * 0.9, 10 + puffAmt * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Main Chunky Frog Body
      const cheek = f.cheekTimer > 0 ? 6 : 0;
      const bodyG = ctx.createRadialGradient(-8, -8, 4, 0, 0, 32);
      bodyG.addColorStop(0, '#78c958');
      bodyG.addColorStop(0.75, '#4f9c42');
      bodyG.addColorStop(1, '#34712e');
      ctx.fillStyle = bodyG;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 27 + cheek, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cute warm cream belly
      ctx.fillStyle = '#f3ebbf';
      ctx.beginPath();
      ctx.ellipse(0, 7, 17 + cheek * 0.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Mossy back spots
      ctx.fillStyle = '#326c2d';
      ctx.beginPath();
      ctx.ellipse(-14, -7, 4.5, 3, -0.4, 0, Math.PI * 2);
      ctx.ellipse(15, -6, 4, 2.8, 0.4, 0, Math.PI * 2);
      ctx.fill();

      // Rosy happy cheeks!
      if (f.happyTimer > 0 || fever) {
        ctx.fillStyle = 'rgba(244, 118, 128, 0.65)';
        ctx.beginPath();
        ctx.ellipse(-15, 2, 5.5, 3.2, 0, 0, Math.PI * 2);
        ctx.ellipse(15, 2, 5.5, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Expressive mouth (opens when snapping tongue!)
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      if (this.tongues.length > 0) {
        ctx.fillStyle = '#802638';
        ctx.beginPath();
        ctx.ellipse(0, 3, 9, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, -1, 10, 0.25 * Math.PI, 0.75 * Math.PI);
        ctx.stroke();
      }

      // Giant expressive Frog Eyes perched atop head!
      const lx = Math.cos(f.lookAngle) * 3.8;
      const ly = Math.sin(f.lookAngle) * 2.8;
      [-13, 13].forEach((ex) => {
        ctx.save();
        ctx.translate(ex, -16);
        ctx.fillStyle = '#68ba4f';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // White eyeball
        ctx.fillStyle = '#fffdf2';
        ctx.beginPath();
        ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
        ctx.fill();

        if (f.dizzyTimer > 0) {
          // Dizzy X-eyes!
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(-4, -4); ctx.lineTo(4, 4);
          ctx.moveTo(4, -4); ctx.lineTo(-4, 4);
          ctx.stroke();
        } else if (f.happyTimer > 0 && f.snapSquint <= 0) {
          // Joyous ^ ^ eyes!
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(0, 3, 5, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
        } else if (f.blinking > 0) {
          // Natural blink eyelid!
          ctx.fillStyle = '#68ba4f';
          ctx.beginPath();
          ctx.arc(0, 0, 8.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(-7, 1); ctx.lineTo(7, 1);
          ctx.stroke();
        } else {
          // Pupil tracks mouse cursor!
          const pr = pikeDanger ? 2.6 : f.snapSquint > 0 ? 4.4 : 3.8;
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(lx, ly, pr, 0, Math.PI * 2);
          ctx.fill();
          // Bright sparkle dot
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(lx - 1.5, ly - 1.8, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      // Cartoon sweat drop during Pike danger!
      if (pikeDanger) {
        ctx.fillStyle = '#9fe7ff';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        const sy = -28 + Math.sin(this.time * 18) * 2.5;
        ctx.beginPath();
        ctx.moveTo(27, sy - 9);
        ctx.quadraticCurveTo(33, sy, 27, sy + 4);
        ctx.quadraticCurveTo(21, sy, 27, sy - 9);
        ctx.fill();
        ctx.stroke();
      }

      // Signature Woven Bamboo Straw Hat!
      ctx.save();
      ctx.translate(0, -24 + (f.hopping ? -3 : 0));
      ctx.rotate(Math.sin(this.time * 3) * 0.03 + (f.hopping ? -0.1 : 0));

      // Golden Lacquer Hat Shield aura!
      if (this.hatShield) {
        ctx.strokeStyle = '#ffd24c';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(0, 0, 29, 10.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Hat brim
      const hg = ctx.createLinearGradient(0, -14, 0, 6);
      hg.addColorStop(0, '#f3d478');
      hg.addColorStop(1, '#c99842');
      ctx.fillStyle = hg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 25, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Conical crown
      ctx.beginPath();
      ctx.moveTo(-14, -2);
      ctx.quadraticCurveTo(0, -20, 14, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Red headband ribbon
      ctx.strokeStyle = '#d94635';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-13, -3);
      ctx.quadraticCurveTo(0, 0, 13, -3);
      ctx.stroke();

      ctx.restore();
      ctx.restore();
    }

    _renderTongues(ctx) {
      const f = this.frog;
      const mx = f.x + Math.cos(f.lookAngle) * 14;
      const my = f.y - f.jumpHeight + Math.sin(f.lookAngle) * 8 - 4;
      for (const tg of this.tongues) {
        const midX = (mx + tg.tipX) * 0.5 - Math.sin(tg.angle) * Math.sin(tg.len * 0.02) * 14;
        const midY = (my + tg.tipY) * 0.5 + Math.cos(tg.angle) * Math.sin(tg.len * 0.02) * 14;

        ctx.save();
        ctx.lineCap = 'round';
        // Dark ink outline
        ctx.strokeStyle = INK;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.quadraticCurveTo(midX, midY, tg.tipX, tg.tipY);
        ctx.stroke();

        // Glossy pink sticky tongue
        ctx.strokeStyle = '#ef6f85';
        ctx.lineWidth = 8.5;
        ctx.stroke();

        ctx.strokeStyle = '#ffc0cb';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Bulbous curled sticky tip!
        ctx.fillStyle = '#ef6f85';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(tg.tipX, tg.tipY, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffd6de';
        ctx.beginPath();
        ctx.arc(tg.tipX - 2.5, tg.tipY - 2.5, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _renderAimReticle(ctx) {
      const t = this._findClickableTarget(this.mouse.x, this.mouse.y, 44);
      if (t) {
        const isWasp = t.type === 'wasp';
        ctx.save();
        ctx.translate(t.x, t.y);
        ctx.strokeStyle = isWasp ? '#ff5f4a' : '#ffe066';
        ctx.lineWidth = 2.8;
        const rad = t.r + 12 + Math.sin(this.time * 14) * 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();
        if (isWasp) {
          ctx.setLineDash([]);
          ctx.fillStyle = '#ff5f4a';
          ctx.font = '900 11px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('PARRY!', 0, -rad - 7);
        }
        ctx.restore();
        return;
      }

      // Dotted hop arc when hovering another lilypad!
      const pd = this.pads.find((p) => !p.submerged && p.id !== this.frog.padId && dist(this.mouse.x, this.mouse.y, p.x, p.y) <= p.r + 12);
      if (pd && !this.frog.hopping) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 248, 210, 0.72)';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.moveTo(this.frog.x, this.frog.y);
        ctx.quadraticCurveTo((this.frog.x + pd.x) * 0.5, Math.min(this.frog.y, pd.y) - 52, pd.x, pd.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = '#fff8dc';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(pd.x, pd.y, pd.r * 0.55, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    _renderCritter(ctx, c) {
      ctx.save();
      ctx.translate(c.x, c.y);
      if (c.parried) ctx.rotate(c.spin);
      else if (c.type === 'wasp' && c.state === 'charge') ctx.rotate(c.chargeAng);

      // Soft drop shadow on water
      if (!c.caught) {
        ctx.save();
        ctx.fillStyle = 'rgba(10, 28, 30, 0.25)';
        ctx.beginPath();
        ctx.ellipse(2, 22, c.r * 0.75, c.r * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const flap = Math.sin(c.wingPh);

      if (c.type === 'dragonfly') {
        const dir = c.vx < 0 ? -1 : 1;
        ctx.scale(dir, 1);
        // 4 iridescent sweeping dragonfly wings
        ctx.fillStyle = 'rgba(218, 255, 250, 0.78)';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        [-1, 1].forEach((s) => {
          ctx.beginPath();
          ctx.ellipse(2, s * (13 + flap * 3.5), 6.2, 14.5, s * -0.22, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(-6, s * (10 + flap * 2.5), 4.6, 11, s * -0.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
        // Slender teal tail
        ctx.fillStyle = '#38d3c9';
        ctx.beginPath();
        ctx.roundRect(-24, -4, 24, 8, 4);
        ctx.fill();
        ctx.stroke();
        // Body & cute round eyes
        ctx.fillStyle = '#53e6a8';
        ctx.beginPath();
        ctx.arc(6, 0, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(10, -2.5, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(11, -2.5, 1.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.type === 'bee') {
        const dir = c.vx < 0 ? -1 : 1;
        ctx.scale(dir, 1);
        // Wings
        ctx.fillStyle = 'rgba(255,255,255,0.78)';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(-2, -14 + flap * 4, 10, 7, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Chubby striped body
        ctx.fillStyle = '#f8ca3e';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, 17, 13.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.fillRect(-10, -11, 5, 22);
        ctx.fillRect(0, -12, 5, 24);
        // Happy eye & blush
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(10, -3, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(11, -3, 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.type === 'firefly') {
        // Warm golden lantern halo
        const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, 32 + Math.sin(this.time * 9 + c.id) * 5);
        glow.addColorStop(0, 'rgba(255, 236, 120, 0.92)');
        glow.addColorStop(1, 'rgba(255, 210, 70, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 36, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255,250,210,0.75)';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(-6, -10 + flap * 3, 9, 4.5, -0.5, 0, Math.PI * 2);
        ctx.ellipse(6, -10 - flap * 3, 9, 4.5, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fff391';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 2, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (c.type === 'wasp') {
        // Angry aim sightline telegraph!
        if (c.state === 'aim' && !c.parried) {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 85, 65, 0.72)';
          ctx.lineWidth = 2.6;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(c.chargeAng) * 320, Math.sin(c.chargeAng) * 320);
          ctx.stroke();
          ctx.restore();
        }
        // Buzzing crimson-tinted wings
        ctx.fillStyle = 'rgba(255,220,210,0.75)';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(-2, -16 + flap * 4, 12, 6, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Sharp stinger
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.moveTo(-18, 0); ctx.lineTo(-30, 0); ctx.lineTo(-18, 5); ctx.closePath();
        ctx.fill();
        // Angry crimson-black body
        ctx.fillStyle = c.parried ? '#ffe066' : '#e04232';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 20, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.fillRect(-11, -12, 5, 24);
        ctx.fillRect(-1, -13, 5, 26);
        // Angry eyebrows!
        ctx.fillStyle = '#fff5e0';
        ctx.beginPath();
        ctx.arc(11, -2, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(6, -7); ctx.lineTo(16, -4);
        ctx.stroke();
      }

      ctx.restore();
    }

    _renderGoldenKoi(ctx, k) {
      const ang = Math.atan2(-Math.cos(k.t * Math.PI) * 160 * Math.PI / k.dur, (k.endX - k.startX) / k.dur);
      ctx.save();
      ctx.translate(k.x, k.y);
      ctx.rotate(ang);
      // Radiant sparkle halo
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 44);
      glow.addColorStop(0, 'rgba(255, 232, 110, 0.72)');
      glow.addColorStop(1, 'rgba(255, 205, 50, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffd24c';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tail
      ctx.beginPath();
      ctx.moveTo(-24, 0); ctx.lineTo(-42, -13); ctx.lineTo(-36, 0); ctx.lineTo(-42, 13); ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Eye
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(14, -4, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(15, -4, 2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    _renderTurtle(ctx, t) {
      ctx.save();
      ctx.translate(t.x, t.y);
      if (t.flipped) {
        ctx.rotate(t.flipT * 12);
        ctx.scale(1 - t.flipT * 0.45, 1 - t.flipT * 0.45);
      } else {
        ctx.rotate(t.angle);
      }
      // Paddling feet
      const padSwing = Math.sin(t.swimPh) * 0.35;
      ctx.fillStyle = '#4e7a48';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      [[-12, -22, 1], [-12, 22, -1], [12, -22, -1], [12, 22, 1]].forEach(([fx, fy, s]) => {
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(padSwing * s);
        ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      });
      // Peeking grumpy head
      if (!t.flipped) {
        ctx.fillStyle = '#5c8c53';
        ctx.beginPath(); ctx.arc(28, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffe566';
        ctx.beginPath(); ctx.arc(32, -4, 2.6, 0, Math.PI * 2); ctx.arc(32, 4, 2.6, 0, Math.PI * 2); ctx.fill();
      }
      // Shell (golden belly when flipped!)
      ctx.fillStyle = t.flipped ? '#e8ca74' : '#3a6646';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Hex pattern
      ctx.strokeStyle = t.flipped ? '#b89440' : '#25422d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    _renderPikeUnder(ctx, pk) {
      const p = pk.phase === 'warn' ? clamp(pk.t / pk.warnDur, 0, 1) : 1;
      ctx.save();
      ctx.translate(pk.x, pk.y);
      // Giant ominous dark shadow circling beneath pad!
      ctx.save();
      ctx.rotate(this.time * (1.8 + p * 3.5));
      ctx.fillStyle = `rgba(6, 22, 26, ${0.32 + p * 0.35})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 38 + p * 26, 18 + p * 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (pk.phase === 'warn') {
        const ringR = lerp(92, 54, p);
        ctx.strokeStyle = p > 0.65 ? '#ff4a38' : '#ffcf56';
        ctx.lineWidth = 3 + p * 2;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#fff5e0';
        ctx.font = '900 18px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', 0, -64 - Math.sin(this.time * 24) * 4);
      }
      ctx.restore();
    }

    _renderPikeJaws(ctx, pk) {
      const rise = pk.phase === 'breach' ? easeOutBack(clamp(pk.t / 0.2, 0, 1)) : 1 - clamp(pk.t / 0.35, 0, 1);
      if (rise <= 0.02) return;
      ctx.save();
      ctx.translate(pk.x, pk.y + (1 - rise) * 45);
      ctx.scale(0.7 + rise * 0.45, rise);

      // Splash fountain behind jaws
      ctx.fillStyle = 'rgba(235, 252, 250, 0.85)';
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.ellipse(i * 15, -18 - Math.abs(i) * 4, 12, 22, i * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }
      // Cartoon giant pike head bursting upward!
      ctx.fillStyle = '#2d4f54';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.arc(0, -10, 44, Math.PI, Math.PI * 2);
      ctx.lineTo(44, 12);
      ctx.lineTo(-44, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Open pink mouth + sharp cartoon teeth!
      ctx.fillStyle = '#8b2937';
      ctx.beginPath();
      ctx.ellipse(0, -2, 30, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fffdf0';
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 8 - 4, -18);
        ctx.lineTo(i * 8, -7);
        ctx.lineTo(i * 8 + 4, -18);
        ctx.closePath();
        ctx.fill();
      }
      // Fierce yellow eyes
      [-20, 20].forEach((ex) => {
        ctx.fillStyle = '#ffe052';
        ctx.beginPath(); ctx.arc(ex, -30, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(ex, -30, 3, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }

    _renderEdgeBank(ctx) {
      const vw = this.vw, vh = this.vh;
      const drawStone = (x, y, rx, ry, rot) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillStyle = '#5f6e64';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(116, 178, 92, 0.58)';
        ctx.beginPath();
        ctx.ellipse(-rx * 0.2, -ry * 0.24, rx * 0.56, ry * 0.42, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      const drawReed = (x, y, h, lean, ph, cattail) => {
        const sway = Math.sin(this.time * 1.6 + ph) * 0.09;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(lean + sway);
        ctx.strokeStyle = '#2d6336';
        ctx.lineWidth = 5.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(8, -h * 0.5, 0, -h);
        ctx.stroke();
        if (cattail) {
          ctx.fillStyle = '#6d442b';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, -h + 8, 6.5, 16, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      };

      // Bottom-left bank cluster
      drawStone(18, vh - 12, 74, 46, 0.18);
      drawStone(96, vh + 8, 48, 32, -0.1);
      drawReed(30, vh - 26, 92, 0.34, 0.4, true);
      drawReed(54, vh - 16, 74, 0.52, 1.8, false);
      drawReed(12, vh - 40, 68, 0.16, 2.7, false);

      // Bottom-right bank cluster
      drawStone(vw - 22, vh - 10, 78, 48, -0.2);
      drawStone(vw - 102, vh + 10, 48, 30, 0.12);
      drawReed(vw - 32, vh - 24, 96, -0.32, 1.1, true);
      drawReed(vw - 58, vh - 16, 72, -0.5, 2.4, false);

      // Top-left & Top-right subtle lily-bank corners (tucked cleanly behind HUD!)
      drawStone(-10, -8, 68, 46, 0.25);
      drawStone(vw + 10, -8, 68, 46, -0.25);
      drawReed(14, 118, 72, 0.48, 0.9, false);
      drawReed(vw - 14, 118, 72, -0.48, 2.0, false);
    }

    _renderLanterns(ctx) {
      for (const l of this.lanterns) {
        const bob = Math.sin(this.time * 1.8 + l.ph) * 3;
        ctx.save();
        ctx.translate(l.x, l.y + bob);
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 62);
        g.addColorStop(0, 'rgba(255, 200, 95, 0.72)');
        g.addColorStop(1, 'rgba(255, 145, 45, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = '#f8c96b';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-14, -18, 28, 28, 6);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      for (const ff of this.fireflies) {
        const a = 0.35 + Math.sin(this.time * 3 + ff.ph) * 0.55;
        if (a <= 0.1) continue;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = '#ffe978';
        ctx.beginPath();
        ctx.arc(ff.x + Math.sin(this.time + ff.ph) * 14, ff.y + Math.cos(this.time * 0.8 + ff.ph) * 10, ff.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _renderEffects(ctx) {
      for (const p of this.particles) {
        const a = 1 - p.t / p.dur;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.globalAlpha = a;
        if (p.kind === 'drop') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'star') {
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const rad = i % 2 === 0 ? p.r * 1.25 : p.r * 0.5;
            const ang = (i * Math.PI) / 4;
            if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
            else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.2;
          ctx.fillRect(-p.r * 0.6, -p.r * 0.4, p.r * 1.2, p.r * 0.8);
          ctx.strokeRect(-p.r * 0.6, -p.r * 0.4, p.r * 1.2, p.r * 0.8);
        }
        ctx.restore();
      }

      for (const fl of this.floats) {
        const p = fl.t / fl.dur;
        const pop = p < 0.14 ? lerp(0.5, 1.2, p / 0.14) : p < 0.25 ? lerp(1.2, 1.0, (p - 0.14) / 0.11) : 1;
        ctx.save();
        ctx.translate(fl.x, fl.y);
        ctx.scale(pop * fl.scale, pop * fl.scale);
        ctx.globalAlpha = p > 0.65 ? 1 - (p - 0.65) / 0.35 : 1;
        ctx.font = '900 22px "Trebuchet MS", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 5;
        ctx.strokeStyle = INK;
        ctx.strokeText(fl.text, 0, 0);
        ctx.fillStyle = fl.color;
        ctx.fillText(fl.text, 0, 0);
        ctx.restore();
      }
    }
  }

  window.pondSling = new PondSling();
})();
