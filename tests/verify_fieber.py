"""Prüft die Fieberkurven-Aufgaben (Buch S. 50/16, K24–K26 und die Übung in ii2) mit sympy.
Aufruf: python tests/verify_fieber.py  (braucht sympy)"""
from sympy import symbols, diff, simplify, exp, E, Rational as R, solve, limit, oo, nsolve

t, a, b = symbols('t a b', real=True)
fails = []
count = 0


def check(name, cond):
    global count
    count += 1
    if not bool(cond):
        fails.append(name)


def same(name, e1, e2):
    check(name, simplify(e1 - e2) == 0)


rd = lambda v, d: round(float(v), d)


def untersuche(name, f, c, t_max, y_max, t_w, steig_w, t_null):
    """Gemeinsame Prüfungen für f(t) = a·t·e^(-bt+d) + c."""
    f1, f2, f3 = diff(f, t), diff(f, t, 2), diff(f, t, 3)
    check(f'{name} Extremstelle', solve(f1, t) == [t_max])
    check(f'{name} Maximum', simplify(f.subs(t, t_max) - y_max) == 0 and f2.subs(t, t_max) < 0)
    check(f'{name} Rand f(0)=c', f.subs(t, 0) == c)
    check(f'{name} Wendestelle', solve(f2, t) == [t_w] and f3.subs(t, t_w) > 0)
    same(f'{name} Steigung im WP', f1.subs(t, t_w), steig_w)
    check(f'{name} f\' Minimum global', f1.subs(t, 0) > steig_w and limit(f1, t, oo) == 0)
    check(f'{name} Grenzwert', limit(f, t, oo) == c and limit(f - c, t, oo) == 0 and (f - c).subs(t, 1000) > 0)
    check(f'{name} Monotonie', all(f1.subs(t, s) < 0 for s in [t_max + R(1, 10), t_w, 3 * t_w, 50])
          and all(f1.subs(t, s) > 0 for s in [0, t_max - R(1, 10)]))
    g = f.subs(t, t_w) + steig_w * (t - t_w)
    check(f'{name} Tangente erreicht c', solve(g - c, t) == [t_null])
    return f1, f2, g


# ===== K24 / Übung: Buch S. 50/16 =====
f = R(3, 2) * t * exp(-t / 2 + 1) + 37
f1, f2, g = untersuche('K24', f, 37, 2, 40, 4, -R(3, 2) / E, 8)
same('K24 f\'', f1, R(3, 2) * exp(-t / 2 + 1) * (1 - t / 2))
same('K24 f\'\'', f2, R(3, 2) * exp(-t / 2 + 1) * (t / 4 - 1))
check('K24 f\'\'(2) = -0,75', f2.subs(t, 2) == -R(3, 4))
check('K24 f(4) = 6/e + 37 ≈ 39,21', simplify(f.subs(t, 4) - 6 / E - 37) == 0 and rd(f.subs(t, 4), 2) == 39.21)
check('K24 f\'(4) ≈ -0,55', rd(-R(3, 2) / E, 2) == -0.55 and rd(-R(3, 2) / E, 3) == -0.552)
same('K24 Tangente', g, -R(3, 2) / E * (t - 4) + 6 / E + 37)
# f) f(t+1) = f(t) - 0,2 hat Lösungen (einmal kurz nach dem Maximum, einmal später)
d = f.subs(t, t + 1) - (f - R(1, 5))
s1, s2 = nsolve(d, t, 1.8), nsolve(d, t, 8.5)
check('K24 f) Gleichung lösbar', 1 < s1 < 2.5 and 7 < s2 < 10)
# g) Max: g(t) = a t e^(-bt+1) + 37
gm = a * t * exp(-b * t + 1) + 37
check('K24 g) Hochstelle 1/b', solve(diff(gm, t), t) == [1 / b])
same('K24 g) Maximum a/b + 37', gm.subs(t, 1 / b), a / b + 37)
gb = gm.subs({a: 2, b: 1})
check('K24 g) Beispiel a=2, b=1', solve(diff(gb, t), t) == [1] and gb.subs(t, 1) == 39 and 1 < 2 and 39 < 40)

# ===== K25: Medikament c(t) = 2,5 t e^(-0,25t+1) =====
f = R(5, 2) * t * exp(-t / 4 + 1)
f1, f2, g = untersuche('K25', f, 0, 4, 10, 8, -R(5, 2) / E, 16)
same('K25 f\'', f1, R(5, 2) * exp(-t / 4 + 1) * (1 - t / 4))
same('K25 f\'\'', f2, R(5, 8) * exp(-t / 4 + 1) * (t / 4 - 2))
check('K25 f\'\'(4) = -0,625', f2.subs(t, 4) == -R(5, 8))
check('K25 f(8) = 20/e ≈ 7,36', simplify(f.subs(t, 8) - 20 / E) == 0 and rd(20 / E, 2) == 7.36)
check('K25 f\'(8) ≈ -0,92', rd(-R(5, 2) / E, 2) == -0.92)
same('K25 Tangente', g, -R(5, 2) / E * (t - 8) + 20 / E)
# f) c(t+2) = c(t): genau eine Lösung, sie liegt in ]2; 4[
s = nsolve(f.subs(t, t + 2) - f, t, 3)
from sympy import sqrt
check('K25 f) c(t+2) = c(t) mit 2 < t < 4', 2 < s < 4 and rd(s, 2) == 3.08)
check('K25 f) exakt t = 2/(√e − 1)', simplify((f.subs(t, t + 2) - f).subs(t, 2 / (sqrt(E) - 1))) == 0 and rd(s - 2 / (sqrt(E) - 1), 8) == 0)
check('K25 f) eindeutig', (f.subs(t, t + 2) - f).subs(t, 2) > 0 and (f.subs(t, t + 2) - f).subs(t, 4) < 0)
# g) neues Medikament: Maximum 15 mg/l nach 6 h
gm = a * t * exp(-b * t + 1)
sol = solve([1 / b - 6, a / b - 15], [a, b], dict=True)
check('K25 g) a = 2,5, b = 1/6', sol == [{a: R(5, 2), b: R(1, 6)}])
gn = gm.subs({a: R(5, 2), b: R(1, 6)})
check('K25 g) Kontrolle', solve(diff(gn, t), t) == [6] and gn.subs(t, 6) == 15)

# ===== K26: Grippewelle E(t) = 2 t e^(-0,2t) + 1 (in Tausend) =====
f = 2 * t * exp(-t / 5) + 1
f1, f2, g = untersuche('K26', f, 1, 5, 10 / E + 1, 10, -2 / E**2, 20)
same('K26 f\'', f1, 2 * exp(-t / 5) * (1 - t / 5))
same('K26 f\'\'', f2, R(2, 5) * exp(-t / 5) * (t / 5 - 2))
check('K26 f\'\'(5) = -0,4/e', simplify(f2.subs(t, 5) + R(2, 5) / E) == 0)
check('K26 E(5) ≈ 4,679 (≈ 4679)', rd(10 / E + 1, 3) == 4.679)
check('K26 E(10) ≈ 3,707', simplify(f.subs(t, 10) - 20 / E**2 - 1) == 0 and rd(f.subs(t, 10), 3) == 3.707)
check('K26 E\'(10) ≈ -0,271', rd(-2 / E**2, 3) == -0.271)
same('K26 Tangente', g, -2 / E**2 * (t - 10) + 20 / E**2 + 1)
# f) E(t+1) > E(t) + 0,5 kommt tatsächlich vor (z. B. t = 0)
check('K26 f) Ungleichung erfüllbar', f.subs(t, 1) > f.subs(t, 0) + R(1, 2))
# g) Nachbarstadt: Maximum gleich hoch, aber erst nach 8 Wochen
gm = a * t * exp(-b * t) + 1
check('K26 g) Hochstelle 1/b', solve(diff(gm, t), t) == [1 / b])
same('K26 g) Maximum a/(be) + 1', gm.subs(t, 1 / b), a / (b * E) + 1)
gn = gm.subs({a: R(5, 4), b: R(1, 8)})
check('K26 g) a = 1,25, b = 0,125', solve(diff(gn, t), t) == [8] and simplify(gn.subs(t, 8) - (10 / E + 1)) == 0)

print(f'{count - len(fails)} von {count} Prüfungen bestanden.')
for f_ in fails:
    print('  FEHLER:', f_)
raise SystemExit(1 if fails else 0)
