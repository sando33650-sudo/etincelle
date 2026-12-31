/* Les armes : chacune tire toute seule, à son rythme. Ses chiffres viennent de son niveau, de ses
   mécanismes, de sa trempe et des caractéristiques du héros. Le même calcul sert au combat, au banc d'essai
   et aux chiffres « avant, après » affichés à la forge. */
const WEAPON = (() => {
  const spec = w => (w.sp != null && ARM[w.t].spec[w.sp]) || {};
  const elem = w => w.el || ARM[w.t].el || null;
  // Rang de l'élément posé à la forge : 0 pour un élément de naissance, puis 1 à 3
  const rank = w => w.el ? Math.max(1, Math.min(TREMPE.max, w.tp || 1)) : 0;
  const sockets = (w, m) => w.lv + (m?.sock || 0);
  const count = arms => { const n = {}; for (const w of arms) n[ARM[w.t].f] = (n[ARM[w.t].f] || 0) + 1; return n };
  const bonus = (f, n) => { const v = FAM[f].v; return v[Math.min(n || 0, v.length - 1)] };

  // Tous les chiffres d'une arme, pour un héros dont les réglages sont m
  function stat(w, m) {
    const d = ARM[w.t], sp = spec(w), k = { dmg: 0, rate: 0, area: 0, crit: 0, fan: 0, thin: 1, dup: 0, bounce: 0, ram: 0, cap: 0, fang: 0 };
    for (const c of (w.me || []).slice(0, sockets(w, m))) { const v = MEC[c.k].v[c.q];
      if (c.k === 'amp') k.dmg += v; if (c.k === 'gear') k.rate += v; if (c.k === 'lens') k.area += v; if (c.k === 'pin') k.crit += v; if (c.k === 'dup') k.dup += v / 100;
      if (c.k === 'fan') { k.fan += v; k.thin *= .8 } if (c.k === 'ram') k.ram += v / 100; if (c.k === 'bounce') k.bounce += v / 100; if (c.k === 'cap') k.cap = k.cap ? k.cap + v - 1 : v; if (c.k === 'fang') k.fang += v / 100 }
    const n0 = d.count || 1, n1 = Math.max(1, n0 + (sp.count || 0)), el = elem(w), rk = rank(w);
    return { t: w.t, lv: w.lv, sp, el, rk, ep: TREMPE.pow[rk], n0, n: n1 + k.fan * Math.ceil(n1 / 2.5), f: 1,
      dmg: d.dmg * LVD[w.lv] * (sp.dmg || 1) * (1 + k.dmg / 100) * k.thin * (1 + (w.el === 'star' ? TREMPE.star : TREMPE.dmg)[rk] / 100) * (1 + m.dmg / 100),
      cd: d.cd / (1 + k.rate / 100) / Math.max(.3, 1 + m.rate / 100), area: (sp.area || 1) * (1 + k.area / 100) * Math.max(.4, 1 + m.area / 100),
      crit: (m.crit + k.crit) / 100, critx: m.critx, dup: k.dup + (m.twin || 0), bounce: k.bounce, ram: k.ram, cap: k.cap, fang: k.fang } }

  // Dégâts par seconde attendus, pour comparer deux choix
  function dps(s) { const d = ARM[s.t], sp = s.sp, c = Math.min(1, s.crit); return s.dmg * d.hits * Math.pow(s.n / s.n0, .85) * (1 + (s.area - 1) * .6) / s.cd * (1 + s.dup) * (1 + c * (s.critx - 1)) * (1 + s.bounce * .7) * (1 + s.ram * .35) * (s.cap ? (2 + s.cap) / 3 : 1) * (1 + s.fang * 2)
    * (sp.pierce ? 1.3 : 1) * (sp.freeze ? 1.2 : 1) * (sp.pool ? 1.35 : 1) * (sp.split ? 1.5 : 1) * (sp.elite ? 1.25 : 1) * (1 + s.ep * (s.el === 'sap' || s.el === 'ember' ? .4 : s.el === 'amber' ? .35 : s.el === 'ice' ? .2 : 0)) * (s.lv > 3 ? 1 + (MASTER.x - 1) / MASTER.n : 1) }
  const power = (arms, m) => arms.reduce((a, w) => a + dps(stat(w, m)), 0);
  return { spec, elem, rank, sockets, count, bonus, stat, dps, power };
})();
