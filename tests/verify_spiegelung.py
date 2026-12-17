"""Prüft die Ergebnisse zu Spiegelungen an den Koordinatenachsen (II.1, K27, K28) mit sympy.
Aufruf: python tests/verify_spiegelung.py  (braucht sympy)"""
from sympy import symbols, diff, simplify, exp, log, E, Rational as R, solve, limit, oo, S, Symbol, Eq

x = symbols('x', real=True)
fails = []
count = 0


def check(name, cond):
    global count
    count += 1
    if not bool(cond):
        fails.append(name)


def same(name, e1, e2):
    check(name, simplify(e1 - e2) == 0)


def spx(f):  # an der x-Achse
    return -f


def spy(f):  # an der y-Achse
    return f.subs(x, -x)


def spo(f):  # am Ursprung
    return -f.subs(x, -x)


def side(f, d, richtung):
    """Liegt der Graph nahe der Asymptote y = d oberhalb (+1) oder unterhalb (-1)?"""
    xv = 40 if richtung > 0 else -40
    v = float((f - d).subs(x, xv))
    return 1 if v > 0 else -1


def lim2(f):
    return limit(f, x, oo), limit(f, x, -oo)


def nullstellen(f):
    return set(simplify(s) for s in solve(Eq(f, 0), x))


# ===== Heft: f(x) = e^x - 2 =====
f = exp(x) - 2
g1, g2, g3 = spx(f), spy(f), spo(f)
same('Heft -f', g1, -exp(x) + 2)
same('Heft f(-x)', g2, exp(-x) - 2)
same('Heft -f(-x)', g3, -exp(-x) + 2)
check('Heft f Grenzwerte', lim2(f) == (oo, -2) and side(f, -2, -1) == 1)
check('Heft -f Grenzwerte', lim2(g1) == (-oo, 2) and side(g1, 2, -1) == -1)
check('Heft f(-x) Grenzwerte', lim2(g2) == (-2, oo) and side(g2, -2, 1) == 1)
check('Heft -f(-x) Grenzwerte', lim2(g3) == (2, -oo) and side(g3, 2, 1) == -1)
check('Heft S_y', [h.subs(x, 0) for h in (f, g1, g2, g3)] == [-1, 1, -1, 1])
check('Heft Nullstellen', nullstellen(f) == {log(2)} and nullstellen(g1) == {log(2)}
      and nullstellen(g2) == {-log(2)} and nullstellen(g3) == {-log(2)})
check('Heft ln 2 ≈ 0,69', round(float(log(2)), 2) == 0.69)
check('Heft Monotonie', diff(f, x).subs(x, 0) > 0 and diff(g1, x).subs(x, 0) < 0
      and diff(g2, x).subs(x, 0) < 0 and diff(g3, x).subs(x, 0) > 0)
check('Heft Krümmung', diff(f, x, 2).subs(x, 0) > 0 and diff(g1, x, 2).subs(x, 0) < 0
      and diff(g2, x, 2).subs(x, 0) > 0 and diff(g3, x, 2).subs(x, 0) < 0)

# Reihenfolge: -e^x + 3 vs -(e^x + 3), e^{-(x-2)}
check('Heft -e^x+3 Asymptote', limit(-exp(x) + 3, x, -oo) == 3)
check('Heft -(e^x+3) Asymptote', limit(-(exp(x) + 3), x, -oo) == -3)
same('Heft e^{-(x-2)}', spy(exp(x)).subs(x, x - 2), exp(-x + 2))
check('Heft (0|1) -> (2|1)', exp(-x + 2).subs(x, 2) == 1)
same('Heft e^{-x-2} = e^{-(x+2)}', spy(exp(x)).subs(x, x + 2), exp(-x - 2))

# Hoch-/Tiefpunkt nach Spiegelung, allgemein mit Beispielfunktion mit HoP (1|3)
p = -(x - 1)**2 + 3
check('Beispiel HoP (1|3)', diff(p, x).subs(x, 1) == 0 and diff(p, x, 2) < 0 and p.subs(x, 1) == 3)
check('x-Achse -> TiP (1|-3)', diff(spx(p), x).subs(x, 1) == 0 and diff(spx(p), x, 2) > 0 and spx(p).subs(x, 1) == -3)
check('y-Achse -> HoP (-1|3)', diff(spy(p), x).subs(x, -1) == 0 and diff(spy(p), x, 2) < 0 and spy(p).subs(x, -1) == 3)
check('Ursprung -> TiP (-1|-3)', diff(spo(p), x).subs(x, -1) == 0 and diff(spo(p), x, 2) > 0 and spo(p).subs(x, -1) == -3)
q = (x - 2)**2 - 1  # Karte: TiP (2|-1)
check('Karte TiP (2|-1)', q.subs(x, 2) == -1 and diff(spx(q), x, 2) < 0 and spx(q).subs(x, 2) == 1
      and spy(q).subs(x, -2) == -1 and diff(spy(q), x, 2) > 0 and spo(q).subs(x, -2) == 1 and diff(spo(q), x, 2) < 0)

# ===== Karten / Quiz =====
same('Quiz y-Achse 2e^{-x}+1', spy(2*exp(-x) + 1), 2*exp(x) + 1)
same('Quiz x-Achse e^x-2', spx(exp(x) - 2), -exp(x) + 2)
same('Quiz Ursprung 3e^{x-1}+2', spo(3*exp(x - 1) + 2), -3*exp(-x - 1) - 2)
same('Quiz Zuordnen e^x+2 = f+4', exp(x) + 2, f + 4)
same('Fehler finden: f(-x)', spy(exp(x - 2) + 1), exp(-x - 2) + 1)
check('Fehler finden: S_y', (exp(-x - 2) + 1).subs(x, 0) == exp(-2) + 1 and limit(exp(-x - 2) + 1, x, oo) == 1)
h = -(exp(x) + 3)
check('Quiz W von -(e^x+3)', limit(h, x, -oo) == -3 and limit(h, x, oo) == -oo and diff(h, x).subs(x, 0) < 0)
g = -exp(-x)
check('Karte -e^{-x}', limit(g, x, oo) == 0 and side(g, 0, 1) == -1 and limit(g, x, -oo) == -oo
      and diff(g, x).subs(x, 0) > 0 and diff(g, x, 2).subs(x, 0) < 0)
check('e^{-x} ≠ -e^x', simplify(exp(-x) + exp(x)) != 0)

# ===== Übung 1: f(x) = 2e^{-x} + 1 =====
f = 2*exp(-x) + 1
g, hh, k = spx(f), spy(f), spo(f)
same('Ü1 g', g, -2*exp(-x) - 1)
same('Ü1 h', hh, 2*exp(x) + 1)
same('Ü1 k', k, -2*exp(x) - 1)
check('Ü1 f', lim2(f) == (1, oo) and side(f, 1, 1) == 1 and f.subs(x, 0) == 3 and diff(f, x).subs(x, 0) < 0 and solve(f, x) == [])
check('Ü1 g', lim2(g) == (-1, -oo) and side(g, -1, 1) == -1 and g.subs(x, 0) == -3 and diff(g, x).subs(x, 0) > 0)
check('Ü1 h', lim2(hh) == (oo, 1) and side(hh, 1, -1) == 1 and hh.subs(x, 0) == 3 and diff(hh, x).subs(x, 0) > 0)

# ===== Übung 2: g(x) = a e^{-x} + d, Asymptote y = 3, S(0|1) =====
a, d = symbols('a d', real=True)
gg = a*exp(-x) + d
sol = solve([Eq(d, 3), Eq(gg.subs(x, 0), 1)], [a, d])
check('Ü2 a, d', sol == {a: -2, d: 3})
gg = -2*exp(-x) + 3
same('Ü2 Konstruktion', 2*spo(exp(x)) + 3, gg)
check('Ü2 Grenzwerte', lim2(gg) == (3, -oo) and side(gg, 3, 1) == -1)
check('Ü2 Nullstelle', len(solve(gg, x)) == 1 and simplify(solve(gg, x)[0] + log(R(3, 2))) == 0 and simplify(-log(R(3, 2)) - log(R(2, 3))) == 0
      and round(float(log(R(2, 3))), 2) == -0.41)
check('Ü2 steigend', simplify(diff(gg, x) - 2*exp(-x)) == 0)

# ===== K27: f(x) = 2e^x - 4 =====
f = 2*exp(x) - 4
check('K27a Grenzwerte', lim2(f) == (oo, -4) and side(f, -4, -1) == 1)
check('K27a S_y, N', f.subs(x, 0) == -2 and nullstellen(f) == {log(2)})
g = spx(f)
same('K27b g', g, -2*exp(x) + 4)
check('K27b', limit(g, x, -oo) == 4 and g.subs(x, 0) == 2 and nullstellen(g) == {log(2)} and limit(g, x, oo) == -oo)
hh = spy(f)
same('K27c h', hh, 2*exp(-x) - 4)
check('K27c Grenzwerte', lim2(hh) == (-4, oo) and side(hh, -4, 1) == 1)
check('K27c fallend, N', simplify(diff(hh, x) + 2*exp(-x)) == 0 and nullstellen(hh) == {-log(2)})
k = -2*exp(-x) + 4
same('K27d k = -f(-x)', spo(f), k)
check('K27d P und Bildpunkt', f.subs(x, 1) == 2*E - 4 and simplify(k.subs(x, -1) - (4 - 2*E)) == 0)

# ===== K28: f(x) = x e^x =====
f = x*exp(x)
same('K28a f\'', diff(f, x), (x + 1)*exp(x))
same('K28a f\'\'', diff(f, x, 2), (x + 2)*exp(x))
check('K28a TiP', solve(diff(f, x), x) == [-1] and simplify(diff(f, x, 2).subs(x, -1) - exp(-1)) == 0
      and simplify(f.subs(x, -1) + 1/E) == 0)
check('K28a Grenzwerte', lim2(f) == (oo, 0) and side(f, 0, -1) == -1)
g = spy(f)
same('K28b g', g, -x*exp(-x))
check('K28b TiP (1|-1/e)', solve(diff(g, x), x) == [1] and diff(g, x, 2).subs(x, 1) > 0 and simplify(g.subs(x, 1) + 1/E) == 0)
check('K28b Grenzwerte', lim2(g) == (0, oo) and side(g, 0, 1) == -1)
hh = spo(f) + 2
same('K28c h', hh, x*exp(-x) + 2)
check('K28c HoP', solve(diff(hh, x), x) == [1] and diff(hh, x, 2).subs(x, 1) < 0 and simplify(hh.subs(x, 1) - (1/E + 2)) == 0)
check('K28c Grenzwerte', lim2(hh) == (2, -oo) and side(hh, 2, 1) == 1)
check('K28c W', limit(hh, x, -oo) == -oo and diff(hh, x).subs(x, 0) > 0 and diff(hh, x).subs(x, 2) < 0)
check('K28d', simplify((-f + 2) - (-(f + 2)) - 4) == 0 and limit(-f + 2, x, -oo) == 2 and limit(-(f + 2), x, -oo) == -2)

print(f'{count - len(fails)} von {count} Prüfungen bestanden.')
for f_ in fails:
    print('  FEHLER:', f_)
raise SystemExit(1 if fails else 0)
