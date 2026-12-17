"""Prüft alle Ergebnisse zu Buch S. 49 (Nr. 10, 11, 12, 13, 15) in content/themen/ii3.yaml mit sympy.
Aufruf: python3 tests/verify_s49.py  (braucht sympy)"""
from sympy import (symbols, diff, simplify, exp, log, sqrt, Rational as R, solve, limit, oo, S, solveset, Symbol)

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


def zeros(f):
    return set(solveset(f, x, S.Reals))


def same_set(name, f, expected):
    got = zeros(f)
    ok = len(got) == len(expected) and all(any(simplify(g - e) == 0 for g in got) for e in expected)
    check(name, ok)


rd = lambda v, d: round(float(v), d)

# ===== Nr. 10: Nullstellen und Ausklammern =====
f10 = {
    'a': (exp(x)*2 - exp(x)*exp(x), exp(x)*(2 - exp(x)), [log(2)]),
    'b': (exp(-x)*9 - x**2*exp(-x), exp(-x)*(9 - x**2), [3, -3]),
    'c': (exp(2*x) - 2*exp(x), exp(x)*(exp(x) - 2), [log(2)]),
    'd': (exp(3*x) - 9*exp(x), exp(x)*(exp(2*x) - 9), [log(3)]),
    'e': (x**2*exp(5*x) - 5*x**2, x**2*(exp(5*x) - 5), [0, log(5)/5]),
    'f': (9*x*exp(-5*x) - 45*exp(-5*x), 9*exp(-5*x)*(x - 5), [5]),
    'g': (12*exp(2*x) - exp(2*x)*2*x**2, 2*exp(2*x)*(6 - x**2), [sqrt(6), -sqrt(6)]),
    'h': (exp(2*x) - exp(x + 2), exp(x)*(exp(x) - exp(2)), [2]),
    'i': (x**2*exp(3*x) + (x - 6)*exp(3*x), exp(3*x)*(x + 3)*(x - 2), [2, -3]),
}
for k, (f, fac, nst) in f10.items():
    same(f'10{k} Faktorisierung', f, fac)
    same_set(f'10{k} Nullstellen', f, nst)
check('10d ln9/2 = ln3', simplify(log(9)/2 - log(3)) == 0)
check('10e doppelte Nullstelle 0', f10['e'][0].subs(x, 0) == 0 and diff(f10['e'][0], x).subs(x, 0) == 0 and diff(f10['e'][0], x, 2).subs(x, 0) != 0)
check('10 Rundungen', rd(log(2), 2) == 0.69 and rd(log(3), 2) == 1.10 and rd(log(5)/5, 2) == 0.32 and rd(sqrt(6), 2) == 2.45)
check('10i Quiz-Ablenker 0 keine Nullstelle', f10['i'][0].subs(x, 0) != 0)

# ===== Nr. 11: Substitution =====
same_set('11a', exp(2*x) - 11*exp(x) + 30, [log(5), log(6)])
same_set('11b', exp(2*x**2) - exp(x**2) - 6, [sqrt(log(3)), -sqrt(log(3))])
same_set('11c', exp(x) - 9*exp(-x), [log(3)])
same_set('11d', 15/exp(x) - 1 - 2*exp(x), [log(R(5, 2))])
u = Symbol('u')
check('11b u', set(solve(u**2 - u - 6, u)) == {3, -2})
check('11d u', set(solve(2*u**2 + u - 15, u)) == {R(5, 2), -3})
check('11 Rundungen', rd(sqrt(log(3)), 3) == 1.048 and rd(log(R(5, 2)), 3) == 0.916)

# ===== Nr. 12 (Abitur 2017) =====
f = 2*exp(x/2) - 1
same_set('12a Nullstelle', f, [-2*log(2)])
check('12a Rundung', rd(-2*log(2), 2) == -1.39)
same('12b f\'', diff(f, x), exp(x/2))
check('12b S auf G_f', f.subs(x, 0) == 1)
m = diff(f, x).subs(x, 0)
t_ = f.subs(x, 0) - m*0
check('12b Tangente y = x + 1', m == 1 and t_ == 1)
xs = solve(m*x + t_, x)
check('12b Schnitt x-Achse -1, Schenkel gleich', xs == [-1] and abs(xs[0]) == t_)

# ===== Nr. 13: f(x) = e^(-x^2) =====
f = exp(-x**2)
check('13A Grenzwerte 0', limit(f, x, oo) == 0 and limit(f, x, -oo) == 0)
check('13A von oben (f > 0)', f.subs(x, 10) > 0 and f.subs(x, -10) > 0)
same('13B f\'', diff(f, x), -2*x*exp(-x**2))
same('13B f\'\'', diff(f, x, 2), exp(-x**2)*(4*x**2 - 2))
check('13B Hochpunkt', solve(diff(f, x), x) == [0] and diff(f, x, 2).subs(x, 0) == -2 and f.subs(x, 0) == 1)
check('13C Monotonie', diff(f, x).subs(x, -1) > 0 and diff(f, x).subs(x, 1) < 0)
check('13D Wendestellen', set(solve(diff(f, x, 2), x)) == {sqrt(R(1, 2)), -sqrt(R(1, 2))})
check('13D VZW f\'\'', diff(f, x, 2).subs(x, -1) > 0 and diff(f, x, 2).subs(x, 0) < 0 and diff(f, x, 2).subs(x, 1) > 0)
same('13D y-Wert', f.subs(x, sqrt(R(1, 2))), exp(-R(1, 2)))
check('13D Rundung', rd(sqrt(0.5), 2) == 0.71 and rd(exp(-0.5), 2) == 0.61)
same('13E Symmetrie', f.subs(x, -x), f)

# ===== Nr. 15: f(x) = e^(2x) - 2e^x =====
f = exp(2*x) - 2*exp(x)
f1, f2 = diff(f, x), diff(f, x, 2)
same('15a Produkt', f, exp(x)*(exp(x) - 2))
same_set('15a Nullstelle', f, [log(2)])
same('15b f\'', f1, 2*exp(x)*(exp(x) - 1))
same('15b f\'\'', f2, 4*exp(x)*(exp(x) - R(1, 2)))
same_set('15b f\'=0', f1, [0])
check('15b Tiefpunkt', f.subs(x, 0) == -1 and f2.subs(x, 0) == 2)
check('15b Monotonie', f1.subs(x, -1) < 0 and f1.subs(x, 1) > 0)
same_set('15b f\'\'=0', f2, [-log(2)])
check('15b ln0,5 = -ln2', simplify(log(R(1, 2)) + log(2)) == 0)
check('15b Krümmung', f2.subs(x, -2) < 0 and f2.subs(x, 0) > 0)
same('15b Wendepunkt y', f.subs(x, -log(2)), -R(3, 4))
check('15b Rundung', rd(-log(2), 2) == -0.69 and rd(-R(3, 4), 2) == -0.75)
check('15c x→+∞', limit(f, x, oo) == oo)
check('15c x→−∞ gegen 0', limit(f, x, -oo) == 0)
check('15c von unten (0^-)', f.subs(x, -10) < 0 and f.subs(x, -30) < 0 and limit(exp(x) - 2, x, -oo) == -2)
check('15c Wertemenge [-1; ∞[ (globales Minimum -1)', f.subs(x, 0) == -1 and all(f.subs(x, v) >= -1 for v in [-5, -1, -R(1, 2), R(1, 2), 1, 3]))

print(f'{count - len(fails)} von {count} Prüfungen bestanden.')
for f_ in fails:
    print('  FEHLER:', f_)
raise SystemExit(1 if fails else 0)
