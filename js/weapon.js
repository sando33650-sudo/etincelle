/* Les armes : chacune tire toute seule, à son rythme. Ses chiffres viennent de son niveau, de ses
   mécanismes, de sa trempe et des caractéristiques du héros. Le même calcul sert au combat, au banc d'essai
   et aux chiffres « avant, après » affichés à la forge. */
const WEAPON = (() => {
  // À partir du niveau 7, une arme cumule ses deux spécialités
  const both = w => w.sp != null && w.lv >= BOTHLV, mix = (a, b) => { const o = {}; for (const s of [a, b]) for (const k in s) if (k !== 'n' && k !== 'd') o[k] = k === 'dmg' || k === 'area' || k === 'big' ? (o[k] || 1) * s[k] : k === 'count' ? (o[k] || 0) + s[k] : Math.max(o[k] || 0, s[k]); return o };
  const spec = w => w.sp == null ? {} : both(w) ? mix(...ARM[w.t].spec) : ARM[w.t].spec[w.sp] || {};
  const specName = w => w.sp == null ? '' : both(w) ? ARM[w.t].spec.map(s => s.n).join(' + ') : ARM[w.t].spec[w.sp].n;
  const elem = w => w.el || ARM[w.t].el || null;
  // Rang de l'élément posé à la forge : 0 pour un élément de naissance, puis 1 à 10
  const rank = (w, k) => { const c = v => Math.max(1, Math.min(TREMPE.max, v || 1)); return k === undefined ? w.el ? c(w.tp) : 0 : w.el === k ? c(w.tp) : w.el2 === k ? c(w.tp2) : 0 };
  const fusion = w => w.el && w.el2 ? fuseOf(w.el, w.el2) : null;
  const sockets = (w, m) => Math.min(4, w.lv) + (w.lv >= 6) + (w.lv >= 9) + (m?.sock || 0);
  /* Pouvoirs qui partent tout seuls, chacun à son rythme. x : force, en secondes de dégâts de l'arme sur une cible. tg : cibles touchées */
  function powers(w) { const L = [], r = k => rank(w, k), f = fusion(w); if (r('ice') > 9) L.push({ k: 'glace', cd: 5, x: 1.6, tg: 12 }); if (r('amber') > 8) L.push({ k: 'ciel', cd: 1.1, x: .42, tg: r('amber') > 9 ? 6 : 3 });
    if (r('ember') > 5) L.push({ k: 'souffle', cd: 1, x: .4, tg: 4, pool: r('ember') > 8 }); if (r('ember') > 9) L.push({ k: 'eruption', cd: 3, x: 1.9, tg: 6 }); if (r('star') > 8) L.push({ k: 'filante', cd: 2, x: 1.4, tg: 4 }); if (r('star') > 9) L.push({ k: 'nova', cd: 4, x: 1.5, tg: 14 });
    if (f) { const n = rank(w, w.el) + rank(w, w.el2); L.push({ k: f, cd: 3.4 - n * .08, x: FUSE[f].x * (.42 + n * .035), tg: FUSE[f].tg, fuse: 1 }) } return L }
  const count = arms => { const n = {}; for (const w of arms) n[ARM[w.t].f] = (n[ARM[w.t].f] || 0) + 1; return n };
  const bonus = (f, n) => { const v = FAM[f].v; return v[Math.min(n || 0, v.length - 1)] };

  // Tous les chiffres d'une arme, pour un héros dont les réglages sont m
  function stat(w, m) {
    const d = ARM[w.t], sp = spec(w), k = { dmg: 0, rate: 0, area: 0, crit: 0, fan: 0, thin: 1, dup: 0, bounce: 0, ram: 0, cap: 0, fang: 0 };
    for (const c of (w.me || []).slice(0, sockets(w, m))) { const v = MEC[c.k].v[c.q];
      if (c.k === 'amp') k.dmg += v; if (c.k === 'gear') k.rate += v; if (c.k === 'lens') k.area += v; if (c.k === 'pin') k.crit += v; if (c.k === 'dup') k.dup += v / 100;
      if (c.k === 'fan') { k.fan += v; k.thin *= .8 } if (c.k === 'ram') k.ram += v / 100; if (c.k === 'bounce') k.bounce += v / 100; if (c.k === 'cap') k.cap = k.cap ? k.cap + v - 1 : v; if (c.k === 'fang') k.fang += v / 100 }
    const n0 = d.count || 1, n1 = Math.max(1, n0 + (sp.count || 0)), el = elem(w), rk = rank(w), rk2 = w.el2 ? rank(w, w.el2) : 0, up = (k, r) => (k === 'star' ? TREMPE.star : TREMPE.dmg)[r] || 0, rs = {}; if (el) rs[el] = rk; if (w.el2) rs[w.el2] = rk2;
    // Zone : au-delà de 160 %, l'arme grandit trois fois moins vite, et le surplus passe en partie dans ses dégâts. Une seule lame ne couvre jamais toute l'arène.
    const wide = (sp.area || 1) * (1 + k.area / 100) * Math.max(.4, 1 + m.area / 100), reach = wide > 1.6 ? Math.min(2.6, 1.6 + (wide - 1.6) * .33) : wide;
    const s = { t: w.t, lv: w.lv, sp, el, rk, el2: w.el2 || null, rk2, rs, ep: TREMPE.pow[rk], pw: powers(w), n0, n: n1 + k.fan * Math.ceil(n1 / 2.5), f: 1,
      dmg: d.dmg * LVD[w.lv] * (sp.dmg || 1) * (1 + k.dmg / 100) * k.thin * (1 + (up(w.el, rk) + up(w.el2, rk2)) / 100) * (1 + m.dmg / 100) * Math.pow(wide / reach, .5),
      cd: d.cd / (1 + k.rate / 100) / Math.max(.3, 1 + m.rate / 100), area: reach,
      crit: (m.crit + k.crit + (rs.star > 2 ? 15 : 0)) / 100, critx: m.critx, dup: k.dup + (m.twin || 0), bounce: k.bounce, ram: k.ram, cap: k.cap, fang: k.fang }; s.q = one(s); return s }
  const master = s => s.lv >= MAXLV ? [MASTER.n10, MASTER.x10] : s.lv > 3 ? [MASTER.n, MASTER.x] : [0, 1];
  // Dégâts par seconde sur une seule cible, sans compter les éléments : la mesure des pouvoirs
  const one = s => { const c = Math.min(1, s.crit), [n, x] = master(s); return s.dmg * Math.max(1, ARM[s.t].hits / 3) * Math.pow(s.n / s.n0, .85) / s.cd * (1 + s.dup) * (1 + c * (s.critx - 1)) * (s.cap ? (2 + s.cap) / 3 : 1) * (n ? 1 + (x - 1) / n : 1) };

  // Dégâts par seconde attendus, pour comparer deux choix
  function dps(s) { const d = ARM[s.t], sp = s.sp, c = Math.min(1, s.crit); return s.dmg * d.hits * Math.pow(s.n / s.n0, .85) * (1 + (s.area - 1) * .6) / s.cd * (1 + s.dup) * (1 + c * (s.critx - 1)) * (1 + s.bounce * .7) * (1 + s.ram * .35) * (s.cap ? (2 + s.cap) / 3 : 1) * (1 + s.fang * 2)
    * (sp.pierce ? 1.3 : 1) * (sp.freeze ? 1.2 : 1) * (sp.pool ? 1.35 : 1) * (sp.split ? 1.5 : 1) * (sp.elite ? 1.25 : 1) * [s.el, s.el2].reduce((a, k) => a + (k ? TREMPE.pow[s.rs[k]] * ({ sap: .3, ember: .3, amber: .3, ice: .15 }[k] || 0) * (s.el2 ? .6 : 1) + (s.rs[k] > 5 ? .12 : 0) : 0), 1) * (master(s)[0] ? 1 + (master(s)[1] - 1) / master(s)[0] : 1) + s.q * s.pw.reduce((a, p) => a + p.x * Math.sqrt(p.tg) * 1.3 / p.cd, 0) }
  const power = (arms, m) => arms.reduce((a, w) => a + dps(stat(w, m)), 0);
  return { spec, specName, both, elem, rank, fusion, powers, master, sockets, count, bonus, stat, dps, power };
})();
