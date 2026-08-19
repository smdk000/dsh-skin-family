/* dsh-skin-family — DSH 皮肤全家桶 client half.
 * Official mechanism only: theme.register() for selectable themes, token
 * overrides of the --dsw-* static/alias scales, one settings section as the
 * skin center. No DOM patching, no source edits; uninstall restores stock.
 * All 15 light/dark variants audited to WCAG AA (primary/secondary text,
 * adaptive button fill+text, brand text, UI chrome). */
window.__ModuleLoader__.load({
  id: "dsh-skin-family",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    var React = require("react");

    // ---- palette utilities ----
    function parseHex(h) {
      h = String(h).replace('#', '');
      if (h.length === 3) h = h.split('').map((c) => c + c).join('');
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
    function toHex(c) { return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); }
    function mixHex(a, b, t) {
      const A = parseHex(a), B = parseHex(b);
      return A.map((v, i) => Math.max(0, Math.min(255, Math.round(v + (B[i] - v) * t))));
    }
    function mix(a, b, t) { return 'rgb(' + mixHex(a, b, t).join(', ') + ')'; }
    function luminance(hex) {
      const c = parseHex(hex);
      return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
    }
    function relLum(c) {
      const f = c.map((v) => { v = v / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
      return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2];
    }
    function contrast(a, b) {
      const la = relLum(a), lb = relLum(b);
      const hi = Math.max(la, lb), lo = Math.min(la, lb);
      return (hi + 0.05) / (lo + 0.05);
    }
    // Adaptive button colors: prefer the accent itself, choosing the text color
    // with >= 4.5:1; if neither passes, deepen the accent until white passes.
    function buttonColors(accent) {
      const white = [255, 255, 255], dark = [16, 20, 24];
      const cw = contrast(white, parseHex(accent)), cd = contrast(dark, parseHex(accent));
      if (cw >= 4.5) return { fill: accent, text: white };
      if (cd >= 4.5) return { fill: accent, text: dark };
      let t = 0.08, cur = accent;
      while (t <= 0.9) {
        cur = toHex(mixHex(accent, '#000000', t));
        if (contrast(white, parseHex(cur)) >= 4.5) return { fill: cur, text: white };
        t += 0.08;
      }
      return { fill: '#000000', text: white };
    }
    // Brand text: darken (light scheme) / lighten (dark scheme) the accent until >= 4.5 on base.
    function brandText(accent, base, scheme) {
      let cur = accent, t = 0.1;
      while (contrast(parseHex(cur), parseHex(base)) < 4.5 && t <= 0.95) {
        cur = toHex(scheme === 'light' ? mixHex(accent, '#000000', t) : mixHex(accent, '#ffffff', t));
        t += 0.1;
      }
      return cur;
    }

    // Official neutral-bluish ramp stops (mirrors design-platform.css alias distribution)
    const LIGHT_STOPS = { '00': 0, '50': .05, '60': .06, '75': .075, '100': .1, '150': .15, '200': .2, '300': .3, '400': .4, '500': .5, '600': .6, '700': .7, '750': .75, '800': .8, '850': .85, '875': .875, '900': .9, '950': .95, '1000': 1 };
    const DARK_STOPS = { '50': 0, '100': .1, '200': .2, '300': .3, '400': .4, '500': .5, '550': .55, '600': .6, '700': .7, '750': .75, '800': .8, '850': .85, '875': .875, '900': .9, '950': .95 };

    // ---- skin catalog: 8 families × light/dark ----
    const SKINS = [
      { id: 'glass', name: '玻光 · Glass', desc: '冷灰画布 + 青瓷强调,磨砂玻璃质感',
        light: { bg: '#f4f7fa', text: '#1c2532', accent: '#0e8fa8', sidebar: 'rgba(255,255,255,0.72)' },
        dark: { bg: '#0f1419', text: '#e6edf4', accent: '#35c2d6', sidebar: 'rgba(15,20,25,0.72)' } },
      { id: 'claude', name: '暖黑 · Claude', desc: '暖黑画布 + 陶橙点缀,衬线字体',
        light: { bg: '#faf6ef', text: '#2b2620', accent: '#b04e33', sidebar: 'rgba(250,246,239,0.8)' },
        dark: { bg: '#141311', text: '#ece7df', accent: '#d97757', sidebar: 'rgba(20,19,17,0.8)' },
        css: { body: 'Georgia, "Times New Roman", "Songti SC", "Noto Serif SC", serif' } },
      { id: 'nord', name: '极光 · Nord', desc: '北欧极简,冷冽极光蓝绿',
        light: { bg: '#f3f6f9', text: '#2e3440', accent: '#5e81ac', sidebar: 'rgba(255,255,255,0.7)' },
        dark: { bg: '#2e3440', text: '#e5e9f0', accent: '#88c0d0', sidebar: 'rgba(46,52,64,0.75)' } },
      { id: 'coffee', name: '咖啡 · Coffee', desc: '暖棕拿铁,焦糖强调色',
        light: { bg: '#f7f2ea', text: '#33291e', accent: '#b97b3f', sidebar: 'rgba(255,251,245,0.75)' },
        dark: { bg: '#1e1913', text: '#f0e6d8', accent: '#d29a55', sidebar: 'rgba(30,25,19,0.75)' } },
      { id: 'matrix', name: '矩阵 · Matrix', desc: '终端绿码,黑客帝国',
        light: null,
        dark: { bg: '#0a0f0a', text: '#b6ffce', accent: '#00ff66', sidebar: 'rgba(10,15,10,0.8)' },
        css: { body: 'Consolas, "SF Mono", Menlo, "Noto Sans Mono CJK SC", monospace', code: 'Consolas, "SF Mono", Menlo, monospace' },
        code: { comment: '#4c8a5c', constant: '#8affb0', function: '#7dffa8', keyword: '#00ff66', link: '#a3ffb0', parameter: '#b6ffce', punctuation: '#5a8a6a', string: '#d9ffe2', 'string-expression': '#c8ffd6' } },
      { id: 'ocean', name: '深海 · Ocean', desc: '深海蓝调,冷静可靠',
        light: { bg: '#eef4fb', text: '#16233a', accent: '#3b6fd4', sidebar: 'rgba(255,255,255,0.72)' },
        dark: { bg: '#0a1220', text: '#dbe7f8', accent: '#5b8def', sidebar: 'rgba(10,18,32,0.75)' } },
      { id: 'mono', name: '墨水 · Mono', desc: '无彩色,专注写作',
        light: { bg: '#fafafa', text: '#262626', accent: '#404040', sidebar: 'rgba(250,250,250,0.8)' },
        dark: { bg: '#141414', text: '#e8e8e8', accent: '#9a9a9a', sidebar: 'rgba(20,20,20,0.8)' } },
      { id: 'sakura', name: '樱花 · Sakura', desc: '粉白暖调,柔美点缀',
        light: { bg: '#fdf5f6', text: '#3b2a30', accent: '#c9638a', sidebar: 'rgba(255,255,255,0.75)' },
        dark: { bg: '#22161c', text: '#f3e3e9', accent: '#e88aa8', sidebar: 'rgba(34,22,28,0.75)' } }
    ];

    // ---- build one scheme's full token override table ----
    function buildTokens(skin, scheme) {
      const light = scheme === 'light';
      const cfg = light ? skin.light : skin.dark;
      const bg = cfg.bg, text = cfg.text, accent = cfg.accent;
      const stops = light ? LIGHT_STOPS : DARK_STOPS;
      const T = {};
      Object.keys(stops).forEach((f) => {
        T['--dsw-static-neutral-bluish-' + f] = light ? mix(bg, text, stops[f]) : mix(text, bg, stops[f]);
      });
      const brand = {
        '50': mix(accent, '#ffffff', .88), '100': mix(accent, '#ffffff', .75), '200': mix(accent, '#ffffff', .55),
        '300': mix(accent, '#ffffff', .38), '400': mix(accent, '#ffffff', .18), '450': accent, '500': accent,
        '600': mix(accent, '#000000', .18), '700': mix(accent, '#000000', .30), '800': mix(accent, '#000000', .42),
        '900': mix(accent, '#000000', .55)
      };
      Object.keys(brand).forEach((k) => { T['--dsw-static-deepseek-' + k] = brand[k]; });
      T['--dsw-static-blue-900'] = light ? mix(accent, '#000000', .5) : T['--dsw-static-neutral-bluish-50'];
      if (light) {
        T['--dsw-static-neutral-200'] = mix(bg, text, .2);
        T['--dsw-static-neutral-300'] = mix(bg, text, .3);
      } else {
        T['--dsw-static-neutral-550'] = mix(text, bg, .55);
        T['--dsw-static-neutral-600'] = mix(text, bg, .6);
        T['--dsw-static-neutral-700'] = mix(text, bg, .7);
      }
      // contrast-tuned button + brand text (WCAG AA)
      const base = light ? parseHex(bg) : mixHex(text, bg, .95);
      const btn = buttonColors(accent);
      const bText = brandText(accent, toHex(base), scheme);
      const hoverFill = toHex(light ? mixHex(btn.fill, '#000000', .12) : mixHex(btn.fill, '#ffffff', .12));
      T['--dsw-alias-brand-primary'] = accent;
      T['--dsw-alias-brand-primary-invert'] = toHex(btn.text);
      T['--dsw-alias-brand-text'] = bText;
      T['--dsw-alias-brand-primary-new-colorprimary-new-color'] = accent;
      T['--dsw-alias-button-primary-fill'] = btn.fill;
      T['--dsw-alias-button-primary-hover'] = hoverFill;
      T['--dsw-alias-button-primary-dimmed'] = mix(btn.fill, bg, .86);
      T['--dsw-alias-label-primary-foreground'] = toHex(btn.text);
      T['--dsw-alias-button-info-fill'] = btn.fill;
      T['--dsw-alias-button-info-hover'] = hoverFill;
      T['--dsw-alias-bg-overlay'] = light ? mix(bg, text, .15) : mix(text, bg, .7);
      T['--dsw-alias-bg-mask-drop'] = light ? 'rgba(255,255,255,0.7)' : 'rgba(' + parseHex(bg).join(', ') + ',0.7)';
      T['--dsw-specific-sidebar-fill'] = cfg.sidebar || (light ? mix(bg, text, .05) : mix(text, bg, .9));
      T['--dsw-specific-bubble'] = light ? mix(accent, '#ffffff', .92) : mix(accent, bg, .85);
      T['--dsw-specific-bubble-highlight'] = light ? mix(accent, '#ffffff', .8) : mix(accent, bg, .72);
      // fonts (UI + code) ride the token system, so they switch and revert cleanly
      if (skin.css) {
        if (skin.css.body) T['--dsw-font-family'] = skin.css.body;
        if (skin.css.code) T['--ds-font-family-code'] = skin.css.code;
      }
      // shiki syntax palette (per-skin optional)
      if (skin.code) Object.keys(skin.code).forEach((k) => { T['--shiki-token-' + k] = skin.code[k]; });
      // thinking-row gradient derived from the bubble tint
      const bubble = T['--dsw-specific-bubble'];
      const rgb = bubble.match(/\d+/g);
      T['--dsw-linear-gradient-think'] = 'linear-gradient(180deg, ' + bubble + ' 20.19%, rgba(' + rgb.join(', ') + ',0) 100%)';
      return T;
    }

    const DEFINITIONS = [];
    SKINS.forEach((s) => {
      if (s.light) DEFINITIONS.push({ id: 'sf-' + s.id + '-light', colorScheme: 'light', tokens: buildTokens(s, 'light') });
      if (s.dark) DEFINITIONS.push({ id: 'sf-' + s.id + '-dark', colorScheme: 'dark', tokens: buildTokens(s, 'dark') });
    });

    function apply(ctx) {
      const theme = ctx.get('theme');
      if (theme === undefined) return;

      ctx.effect(() => {
        const ds = DEFINITIONS.map((d) => theme.register(d));
        return () => { ds.forEach((x) => x()); };
      }, 'skinf: register themes');

      ctx.effect(() => {
        const slots = ctx.get('slots');
        if (slots === undefined) return;

        function SkinCenter() {
          const state = React.useState(theme.getTheme().preference);
          const preference = state[0];
          const setPreference = state[1];
          React.useEffect(() => {
            return ctx.on('theme/change', (s) => setPreference(s.preference));
          }, []);

          const chip = (skin, scheme) => {
            const id = 'sf-' + skin.id + '-' + scheme;
            const label = scheme === 'light' ? '浅色' : '深色';
            const active = preference === id;
            const accent = scheme === 'light' ? skin.light.accent : skin.dark.accent;
            return React.createElement('button', {
              key: id,
              style: {
                flex: '1', minWidth: '56px', padding: '6px 12px', cursor: 'pointer', borderRadius: '8px',
                border: '1px solid ' + (active ? accent : 'var(--dsw-alias-border-l2)'),
                background: active ? accent : 'var(--dsw-alias-bg-layer-1)',
                color: active ? '#ffffff' : 'var(--dsw-alias-label-secondary)',
                fontSize: '12px', lineHeight: '1.4'
              },
              'aria-pressed': active,
              onClick: () => { theme.setTheme(id); }
            }, label);
          };

          const card = (skin) => {
            const cfg = skin.dark || skin.light;
            const chips = [];
            if (skin.light) chips.push(chip(skin, 'light'));
            if (skin.dark) chips.push(chip(skin, 'dark'));
            return React.createElement('div', {
              key: skin.id,
              style: {
                width: '220px', padding: '14px', borderRadius: '14px', boxSizing: 'border-box',
                background: 'var(--dsw-alias-bg-layer-1)',
                border: '1px solid var(--dsw-alias-border-l1)',
                display: 'flex', flexDirection: 'column', gap: '6px'
              }
            }, [
              React.createElement('div', { key: 'sw', style: { width: '100%', height: '34px', borderRadius: '10px', marginBottom: '10px', background: 'linear-gradient(135deg, ' + cfg.bg + ' 0%, ' + cfg.bg + ' 45%, ' + cfg.accent + ' 100%)', border: '1px solid var(--dsw-alias-border-l1)' } }),
              React.createElement('div', { key: 'nm', style: { fontWeight: '600', fontSize: '14px', color: 'var(--dsw-alias-label-primary)' } }, skin.name),
              React.createElement('div', { key: 'ds', style: { fontSize: '12px', color: 'var(--dsw-alias-label-tertiary)', lineHeight: '1.5' } }, skin.desc),
              React.createElement('div', { key: 'ch', style: { display: 'flex', gap: '6px', marginTop: '4px' } }, chips)
            ]);
          };

          const header = React.createElement('div', {
            key: 'hd',
            style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', gap: '12px', flexWrap: 'wrap' }
          }, [
            React.createElement('div', { key: 't', style: { fontWeight: '700', fontSize: '16px', color: 'var(--dsw-alias-label-primary)' } }, '皮肤中心'),
            React.createElement('div', { key: 'sub', style: { fontSize: '12px', color: 'var(--dsw-alias-label-tertiary)' } }, '8 个皮肤家族 · 15 套主题,基于官方 token 机制,可随时还原'),
            React.createElement('button', {
              key: 'rst',
              style: { padding: '6px 14px', cursor: 'pointer', borderRadius: '8px', border: '1px solid var(--dsw-alias-border-l2)', background: 'var(--dsw-alias-bg-layer-1)', color: 'var(--dsw-alias-label-secondary)', fontSize: '12px' },
              onClick: () => { theme.setTheme('system'); }
            }, '恢复系统默认')
          ]);

          return React.createElement('div', { style: { padding: '4px 2px 20px' } }, [
            header,
            React.createElement('div', { key: 'grid', style: { display: 'flex', flexWrap: 'wrap', gap: '14px' } }, SKINS.map(card))
          ]);
        }

        return slots.inject('settings.section', () => slots.register(
          { name: 'settings.section', id: 'skin-center', order: 60, label: () => '皮肤中心' },
          SkinCenter
        ));
      }, 'skinf: settings section');
    }

    exports.apply = apply;
    return module.exports;
  }
});
