/* ac-feedback: the same model as model.py, in the browser. */
(function (root) {
  'use strict';

  var RHO = 1.2, CP = 1005.0, SHELTER = 0.10;
  var FLOOR_HEIGHT = 3.0, FRONTAGE = 8.0, SIDES = 2;
  var T_SET = 25.0, UA = 180.0, INTERNAL = 500.0;
  var COP_RATED = 3.2, COP_SLOPE = 0.025, COP_FLOOR = 1.4;

  function cop(tOut) {
    return Math.max(COP_FLOOR, COP_RATED * (1.0 - COP_SLOPE * (tOut - 35.0)));
  }

  function flatsPerMetre(height) {
    return SIDES * (height / FLOOR_HEIGHT) / FRONTAGE;
  }

  function flatLoad(tAir) {
    return UA * Math.max(0.0, tAir - T_SET) + INTERNAL;
  }

  function coolingLoad(tAir, height, penetration) {
    return flatsPerMetre(height) * penetration * flatLoad(tAir);
  }

  function electric(tAir, height, penetration) {
    return flatsPerMetre(height) * penetration * flatLoad(tAir) / cop(tAir);
  }

  function rejected(tAir, height, penetration) {
    var perFlat = flatLoad(tAir) * (1.0 + 1.0 / cop(tAir));
    return flatsPerMetre(height) * penetration * perFlat;
  }

  function riseFromHeat(q, wind, height) {
    if (wind <= 0) return Infinity;
    return q / (RHO * SHELTER * wind * height * CP);
  }

  function solve(tBase, wind, height, penetration, iters, tol) {
    iters = iters || 200;
    tol = tol || 1e-9;
    var history = [], steps = 0, tAir, q;

    if (rejected(tBase, height, penetration) <= 0) {
      return { tAir: tBase, rise: 0, cooling: 0, electric: 0, rejected: 0,
               electricNoFeedback: 0, iterations: 0, history: [] };
    }

    var residual = function (t) {
      return t - (tBase + riseFromHeat(rejected(t, height, penetration), wind, height));
    };

    var lo = tBase, hi = tBase + 1.0, guard = 0;
    while (residual(hi) < 0 && guard < 60) { hi += 1.0; guard++; }

    while (steps < iters && (hi - lo) > tol) {
      var mid = 0.5 * (lo + hi);
      if (residual(mid) > 0) hi = mid; else lo = mid;
      history.push([mid, residual(mid)]);
      steps++;
    }

    tAir = 0.5 * (lo + hi);
    q = rejected(tAir, height, penetration);
    return {
      tAir: tAir,
      rise: tAir - tBase,
      cooling: coolingLoad(tAir, height, penetration),
      electric: electric(tAir, height, penetration),
      rejected: q,
      electricNoFeedback: electric(tBase, height, penetration),
      iterations: steps,
      history: history
    };
  }

  function summary(tBase, wind, height, penetration) {
    var s = solve(tBase, wind, height, penetration);
    s.extra = s.electric - s.electricNoFeedback;
    s.extraShare = s.electric <= 0 ? 0 : s.extra / s.electric;
    s.flats = flatsPerMetre(height) * penetration;
    s.cop = cop(s.tAir);
    return s;
  }

  var api = {
    RHO: RHO, CP: CP, SHELTER: SHELTER, T_SET: T_SET, UA: UA, INTERNAL: INTERNAL,
    COP_RATED: COP_RATED, COP_FLOOR: COP_FLOOR, FLOOR_HEIGHT: FLOOR_HEIGHT,
    FRONTAGE: FRONTAGE, SIDES: SIDES,
    cop: cop, flatsPerMetre: flatsPerMetre, coolingLoad: coolingLoad, electric: electric,
    rejected: rejected, riseFromHeat: riseFromHeat, solve: solve, summary: summary
  };
  root.AF = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
