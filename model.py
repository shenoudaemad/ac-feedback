"""ac-feedback: a street full of air conditioners heats itself, and then works harder.

Every air conditioner moves heat out of a flat and dumps it into the street. Hotter
street air means every unit works harder, which dumps more heat, which makes the
street hotter still. The model solves that loop instead of ignoring it: it finds the
street temperature at which the heat the units dump is exactly the heat the air can
carry away.

Standard library only. model.js is the same model in JavaScript for the page.
"""

import math

RHO = 1.2          # kg/m3, air density
CP = 1005.0        # J/kgK, air heat capacity
SHELTER = 0.10     # canyon sheltering: the air in a street moves at a tenth of the wind above it

FLOOR_HEIGHT = 3.0     # m per floor
FRONTAGE = 8.0         # m of street frontage per flat
SIDES = 2              # buildings on both sides of the street
T_SET = 25.0           # C, the temperature the flat is held at
UA = 180.0             # W/K, how fast a flat takes heat from outside
INTERNAL = 500.0       # W, people, lights, appliances
COP_RATED = 3.2        # at 35 C
COP_SLOPE = 0.025      # COP falls 2.5% per degree above 35 C
COP_FLOOR = 1.4


def cop(t_out):
    return max(COP_FLOOR, COP_RATED * (1.0 - COP_SLOPE * (t_out - 35.0)))


def flats_per_metre(height):
    """Flats per metre of street length, both sides."""
    return SIDES * (height / FLOOR_HEIGHT) / FRONTAGE


def cooling_load(t_air, height, penetration=1.0):
    """Watts of cooling per metre of street, at a given street air temperature."""
    q_flat = UA * max(0.0, t_air - T_SET) + INTERNAL
    return flats_per_metre(height) * penetration * q_flat


def electric(t_air, height, penetration=1.0):
    """Watts of electricity per metre of street."""
    q_flat = UA * max(0.0, t_air - T_SET) + INTERNAL
    return flats_per_metre(height) * penetration * q_flat / cop(t_air)


def rejected(t_air, height, penetration=1.0):
    """Watts of heat dumped into the street per metre: the cooling plus the work."""
    q_flat = UA * max(0.0, t_air - T_SET) + INTERNAL
    per_flat = q_flat * (1.0 + 1.0 / cop(t_air))
    return flats_per_metre(height) * penetration * per_flat


def rise_from_heat(q_watts_per_m, wind, height):
    """How much the street air warms up carrying that heat away."""
    if wind <= 0:
        return float("inf")
    m_dot = RHO * SHELTER * wind * height      # kg/s per metre of street
    return q_watts_per_m / (m_dot * CP)


def solve(t_base, wind, height, penetration=1.0, iters=200, tol=1e-9):
    """Fixed point: the street temperature where the dumped heat is carried away.

    The residual t - (t_base + rise(t)) only grows with t, so a bisection always
    lands on the one temperature where the loop is in balance.
    """
    def residual(t):
        return t - (t_base + rise_from_heat(rejected(t, height, penetration), wind, height))

    history = []
    steps = 0
    if rejected(t_base, height, penetration) <= 0:
        t_air = t_base            # nothing is being dumped, so nothing warms up
        q = 0.0
        return {
            "t_air": t_air, "rise": 0.0, "cooling": 0.0, "electric": 0.0,
            "rejected": 0.0, "electric_no_feedback": 0.0, "iterations": 0, "history": [],
        }

    lo = t_base
    hi = t_base + 1.0
    guard = 0
    while residual(hi) < 0 and guard < 60:
        hi += 1.0
        guard += 1

    while steps < iters and (hi - lo) > tol:
        mid = 0.5 * (lo + hi)
        if residual(mid) > 0:
            hi = mid
        else:
            lo = mid
        history.append((mid, residual(mid)))
        steps += 1

    t_air = 0.5 * (lo + hi)
    q = rejected(t_air, height, penetration)
    return {
        "t_air": t_air,
        "rise": t_air - t_base,
        "cooling": cooling_load(t_air, height, penetration),
        "electric": electric(t_air, height, penetration),
        "rejected": q,
        "electric_no_feedback": electric(t_base, height, penetration),
        "iterations": steps,
        "history": history,
    }


def summary(t_base=38.0, wind=2.0, height=18.0, penetration=0.6):
    s = solve(t_base, wind, height, penetration)
    extra = s["electric"] - s["electric_no_feedback"]
    s["extra"] = extra
    s["extra_share"] = 0.0 if s["electric"] <= 0 else extra / s["electric"]
    s["flats"] = flats_per_metre(height) * penetration
    s["cop"] = cop(s["t_air"])
    return s


if __name__ == "__main__":
    for wind in (0.5, 1.0, 2.0, 4.0, 6.0):
        s = summary(wind=wind)
        print(f"wind {wind:>3} m/s: street {s['t_air']:.1f} C (+{s['rise']:.2f}), "
              f"electric {s['electric']/1000:.1f} kW/m, extra {s['extra_share']*100:.0f}%")
