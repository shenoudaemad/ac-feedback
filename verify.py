"""Checks for the ac-feedback model. Run: python3 verify.py"""

import model as M

FAILED = []


def check(name, ok, detail=""):
    print(("PASS  " if ok else "FAIL  ") + name + (("  " + detail) if detail else ""))
    if not ok:
        FAILED.append(name)


def test_cop():
    check("rated COP at 35 C", abs(M.cop(35.0) - M.COP_RATED) < 1e-12, f"{M.cop(35.0):.2f}")
    check("COP falls as the street heats up", M.cop(42.0) < M.cop(38.0) < M.cop(35.0))
    check("COP never drops below its floor", M.cop(80.0) >= M.COP_FLOOR)


def test_geometry():
    check("18 m of building, both sides, is 1.5 flats per metre",
          abs(M.flats_per_metre(18.0) - 1.5) < 1e-12, f"{M.flats_per_metre(18.0):.3f}")
    check("no buildings, no flats", M.flats_per_metre(0.0) == 0.0)


def test_energy_balance():
    s = M.solve(38.0, 1.5, 18.0, 0.6)
    back = M.rise_from_heat(s["rejected"], 1.5, 18.0)
    check("the heat dumped equals the heat the air carries away",
          abs(back - s["rise"]) < 1e-9, f"{back:.6f} vs {s['rise']:.6f} K")


def test_fixed_point():
    s = M.solve(38.0, 1.5, 18.0, 0.6)
    again = M.rise_from_heat(M.rejected(s["t_air"], 18.0, 0.6), 1.5, 18.0)
    check("the solution is a true fixed point", abs(again - s["rise"]) < 1e-9)
    check("it settles well inside the iteration budget", s["iterations"] < 200, f"{s['iterations']}")


def test_no_ac_no_heat():
    s = M.solve(38.0, 1.5, 18.0, 0.0)
    check("no air conditioners means no extra heat", abs(s["rise"]) < 1e-12 and s["electric"] == 0.0)


def test_monotonic():
    rises = [M.solve(38.0, w, 18.0, 0.6)["rise"] for w in (0.5, 1.0, 2.0, 4.0, 8.0)]
    check("more wind means a cooler street",
          all(rises[i + 1] < rises[i] for i in range(len(rises) - 1)),
          " ".join(f"{r:.2f}" for r in rises))
    pens = [M.solve(38.0, 1.5, 18.0, p)["rise"] for p in (0.2, 0.4, 0.6, 0.8, 1.0)]
    check("more air conditioners means a hotter street",
          all(pens[i + 1] > pens[i] for i in range(len(pens) - 1)),
          " ".join(f"{r:.2f}" for r in pens))
    bases = [M.solve(t, 1.5, 18.0, 0.6)["rise"] for t in (32.0, 35.0, 38.0, 41.0, 44.0)]
    check("a hotter day makes the loop worse",
          all(bases[i + 1] > bases[i] for i in range(len(bases) - 1)),
          " ".join(f"{r:.2f}" for r in bases))


def test_convergence_sweep():
    worst = 0
    for t in (30.0, 36.0, 42.0, 48.0):
        for w in (0.3, 0.6, 1.5, 5.0):
            for h in (6.0, 18.0, 36.0):
                for p in (0.0, 0.5, 1.0):
                    worst = max(worst, M.solve(t, w, h, p)["iterations"])
    check("every combination settles", worst < 200, f"worst {worst} iterations")


def test_electricity_identity():
    s = M.solve(40.0, 1.5, 18.0, 0.7)
    check("electricity is cooling divided by COP",
          abs(s["electric"] - s["cooling"] / M.cop(s["t_air"])) < 1e-9)


def test_feedback_costs_power():
    s = M.summary(38.0, 1.5, 18.0, 0.6)
    check("the loop costs extra electricity", s["electric"] > s["electric_no_feedback"],
          f"{s['electric']:.0f} vs {s['electric_no_feedback']:.0f} W/m")
    check("the extra share is a sensible fraction", 0.0 <= s["extra_share"] < 1.0,
          f"{s['extra_share']*100:.0f}%")


def test_determinism():
    a = M.summary(38.0, 1.5, 18.0, 0.6)
    b = M.summary(38.0, 1.5, 18.0, 0.6)
    check("same inputs give the same answer", a["t_air"] == b["t_air"] and a["electric"] == b["electric"])


if __name__ == "__main__":
    test_cop()
    test_geometry()
    test_energy_balance()
    test_fixed_point()
    test_no_ac_no_heat()
    test_monotonic()
    test_convergence_sweep()
    test_electricity_identity()
    test_feedback_costs_power()
    test_determinism()
    print()
    if FAILED:
        print(f"{len(FAILED)} check(s) failed")
        raise SystemExit(1)
    print("all checks passed")
