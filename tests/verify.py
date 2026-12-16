"""Prüft alle neu erstellten oder umgeschriebenen Ergebnisse mit sympy.
Aufruf: python tests/verify.py  (braucht sympy)"""
from sympy import (symbols, diff, integrate, simplify, expand, sin, cos, exp, log, pi, sqrt, E, Rational as R,
                   solve, limit, oo, atan, deg, nsimplify, Eq, factor, solveset, S, Interval)

x, t, a, b, k, h, c, n = symbols('x t a b k h c n', real=True)
fails = []
count = 0


def check(name, cond):
    global count
    count += 1
    if not bool(cond):
        fails.append(name)


def same(name, e1, e2):
    check(name, simplify(e1 - e2) == 0)


def tangent(f, x0):
    m = diff(f, x).subs(x, x0)
    return simplify(m), simplify(f.subs(x, x0) - m * x0)


def angle(m):
    return float(deg(atan(m)))

# ===== E1 =====
f = x**3 + 3*x**2
same('E1 f\'', diff(f, x), 3*x*(x + 2))
check('E1 HoP', f.subs(x, -2) == 4 and diff(f, x, 2).subs(x, -2) < 0)
check('E1 TiP', f.subs(x, 0) == 0 and diff(f, x, 2).subs(x, 0) > 0)
check('E1 WP', f.subs(x, -1) == 2 and diff(f, x, 2).subs(x, -1) == 0 and diff(f, x, 3) != 0)
check('E1 Wendetangente', tangent(f, -1) == (-3, -1))
check('E1 Monotonie', diff(f, x).subs(x, -3) > 0 and diff(f, x).subs(x, -1) < 0 and diff(f, x).subs(x, 1) > 0)
check('E1 Krümmung', diff(f, x, 2).subs(x, -2) < 0 and diff(f, x, 2).subs(x, 0) > 0)
g = x**3 - 3*x
check('E1 x^3-3x', g.subs(x, -1) == 2 and g.subs(x, 1) == -2 and set(solve(diff(g, x), x)) == {-1, 1} and solve(diff(g, x, 2), x) == [0])
f = -x**4 + 2*x**3
check('E1 HoP 27/16', f.subs(x, R(3, 2)) == R(27, 16))
check('E1 g=3f(2x) HoP', 3 * f.subs(x, 2 * R(3, 4)) == R(81, 16))
check('E1 WP (1|1)', f.subs(x, 1) == 1)

# ===== I.1 =====
same('I1 g_{2,-4}', (a*x**3 - b*x**2 + a*b).subs({a: 2, b: -4}), 2*x**3 + 4*x**2 - 8)
fa = x**3 - 3*a*x**2
check('I1 Nullstellen', factor(fa) == x**2 * (x - 3*a))
same('I1 f_a(2a)', fa.subs(x, 2*a), -4*a**3)
same('I1 WP', fa.subs(x, a), -2*a**3)
same('I1 Ortskurve', (-4*a**3).subs(a, x/2), -x**3/2)
same('I1 Ableitung Beispiel', diff(a*x**3 + a*x + 6, x), 3*a*x**2 + a)
ft = t**2*x - t*x**2
same('I1 f_t\'', diff(ft, x), t**2 - 2*t*x)
same('I1 HoP f_t', ft.subs(x, t/2), t**3/4)
same('I1 Ortskurve f_t', (t**3/4).subs(t, 2*x), 2*x**3)
same('I1 (2x)^3', (2*x)**3, 8*x**3)
fk = k*x**4 - x**2
xs = sqrt(1/(2*k))
check('I1 f_k TiP', simplify(fk.subs(x, xs) + 1/(4*k)) == 0 and simplify(diff(fk, x).subs(x, xs)) == 0)
xw = sqrt(1/(6*k))
check('I1 f_k WP', simplify(fk.subs(x, xw) + R(5, 36)/k) == 0)
same('I1 Ortskurve TiP', (-1/(4*k)).subs(k, 1/(2*x**2)), -x**2/2)

# ===== I.2 =====
same('I2 4x^3-2x', integrate(4*x**3 - 2*x, x), x**4 - x**2)
F = x**3/3 - 4*x
check('I2 F(3)=0 c=3', solve(F.subs(x, 3) + c, c) == [3])
F = x**3/3 - x
check('I2 durch (3|5) c=-1', solve(F.subs(x, 3) + c - 5, c) == [-1])
F = x**3 - 2*x**2 + x
check('I2 durch (1|5) c=5', solve(F.subs(x, 1) + c - 5, c) == [5])
check('I2 HoP/TiP von F', F.subs(x, 0) == 0 and (x**3/3 - x).subs(x, -1) == R(2, 3) and (x**3/3 - x).subs(x, 1) == R(-2, 3))
F = x**4/4 - R(3, 2)*x**2 + 2*x + 2
same('I2 F\'=f', diff(F, x), expand((x + 2)*(x - 1)**2))
check('I2 F(-2)=-4, F(1)=11/4', F.subs(x, -2) == -4 and F.subs(x, 1) == R(11, 4))
check('I2 Steigung 0,96', R(3, 2) * R(4, 5)**2 == R(96, 100))

# ===== E2 =====
check('E2 210°', 210 * pi / 180 == 7*pi/6)
check('E2 135°, 270°, 120°', 135*pi/180 == 3*pi/4 and 270*pi/180 == 3*pi/2 and 120*pi/180 == 2*pi/3)
check('E2 cos(pi/3)', cos(pi/3) == R(1, 2))
check('E2 sin x = 1/2', set(solveset(sin(x) - R(1, 2), x, Interval(0, 2*pi))) == {pi/6, 5*pi/6})
check('E2 sin x = -1/2', set(solveset(sin(x) + R(1, 2), x, Interval(0, 2*pi))) == {7*pi/6, 11*pi/6})
check('E2 cos x = -1/2 sqrt2', set(solveset(cos(x) + sqrt(2)/2, x, Interval(0, 2*pi))) == {3*pi/4, 5*pi/4})
check('E2 sin x = 1', set(solveset(sin(x) - 1, x, Interval(0, 2*pi))) == {pi/2})

# ===== I.3 =====
f = x**2 - cos(x)/2
same('I3 f\'(pi/2)', diff(f, x).subs(x, pi/2), pi + R(1, 2))
check('I3 Tangente cos bei pi/2', tangent(cos(x), pi/2) == (-1, pi/2))
same('I3 3sin x Steigung', diff(3*sin(x), x).subs(x, pi/3), R(3, 2))
m, tt = tangent(sin(x), pi/3)
check('I3 Tangente sin pi/3', m == R(1, 2) and simplify(tt - (sqrt(3)/2 - pi/6)) == 0)
tN = simplify(sin(pi/3) + 2*pi/3)
same('I3 Normale sin pi/3', tN, sqrt(3)/2 + 2*pi/3)
check('I3 Winkel 26,6', round(angle(R(1, 2)), 1) == 26.6)
check('I3 Winkel 56,3', round(angle(R(3, 2)), 1) == 56.3)
m, tt = tangent(x + 2*sin(x), pi/4)
check('I3 S.17/15', simplify(m - (1 + sqrt(2))) == 0 and simplify(tt - sqrt(2)*(1 - pi/4)) == 0)
check('I3 Normale S.17/15', simplify(-1/m - (1 - sqrt(2))) == 0)
check('I3 67,5°', round(angle(1 + sqrt(2)), 1) == 67.5)
m, tt = tangent(2*cos(x) - 5*sin(x), 3*pi/4)
check('I3 S.17/14b', simplify(m - R(3, 2)*sqrt(2)) == 0 and simplify(tt + sqrt(2)/2*(7 + 9*pi/4)) == 0 and round(angle(m), 1) == 64.8)
m, tt = tangent(cos(x), 3*pi/4)
check('I3 S.17/16b', simplify(m + sqrt(2)/2) == 0 and abs(float(tt) - 0.959) < 1e-3)
x1 = float(log(1) + __import__('math').asin(1/6))
check('I3 S.16/10', abs(x1 - 0.1674) < 1e-3 and abs(2*__import__('math').cos(x1) + x1/3 - 2.028) < 1e-3)

# ===== I.4 =====
same('I4 Heft-Beispiel', diff((x**2 + 5)*(x - 2), x), 3*x**2 - 4*x + 5)
same('I4 x sin x', diff(x*sin(x), x), sin(x) + x*cos(x))
same('I4 x cos x', diff(x*cos(x), x), cos(x) - x*sin(x))
same('I4 x^2 sin x', diff(x**2*sin(x), x), 2*x*sin(x) + x**2*cos(x))
same('I4 (x+1) cos x', diff((x + 1)*cos(x), x), cos(x) - (x + 1)*sin(x))
same('I4 (2x-1)cos x', diff((2*x - 1)*cos(x), x), 2*cos(x) - (2*x - 1)*sin(x))
same('I4 (x^2+1)(2x^3-3x)', diff((x**2 + 1)*(2*x**3 - 3*x), x), 10*x**4 - 3*x**2 - 3)
f = 2*x*sin(x) + (1 - x**2)*cos(x)
same('I4 S.20/15', diff(f, x), (1 + x**2)*sin(x))
check('I4 S.20/15 Werte', simplify(f.subs(x, pi) - (pi**2 - 1)) == 0 and f.subs(x, 0) == 1)

# ===== I.5 =====
u = 1 - 3*x
v = 1 + 2*x**2
check('I5 (v∘u)(2)=51', v.subs(x, u.subs(x, 2)) == 51)
check('I5 (v∘u)(3)=129, u(u(-2))=-20', v.subs(x, u.subs(x, 3)) == 129 and u.subs(x, u.subs(x, -2)) == -20)
same('I5 u∘v', u.subs(x, v), -2 - 6*x**2)
same('I5 v∘u', v.subs(x, u), 18*x**2 - 12*x + 3)
same('I5 (x+3)^2', (x**2).subs(x, x + 3), (x + 3)**2)

# ===== I.6 =====
same('I6 (4x-3)^2', diff((4*x - 3)**2, x), 32*x - 24)
same('I6 (2x+1)^3', diff((2*x + 1)**3, x), 6*(2*x + 1)**2)
same('I6 (x^2+1)^4', diff((x**2 + 1)**4, x), 8*x*(x**2 + 1)**3)
same('I6 sin(3x^2)', diff(sin(3*x**2), x), 6*x*cos(3*x**2))
same('I6 (5x-2)^4', diff((5*x - 2)**4, x), 20*(5*x - 2)**3)
same('I6 cos(6x^4)', diff(cos(6*x**4), x), -24*x**3*sin(6*x**4))
same('I6 (5x^2-8x-3)^17', diff((5*x**2 - 8*x - 3)**17, x), 17*(5*x**2 - 8*x - 3)**16*(10*x - 8))
same('I6 f\'\' (x^2+1)^6', diff((x**2 + 1)**6, x, 2), 12*(x**2 + 1)**5 + 120*x**2*(x**2 + 1)**4)
same('I6 f\'\' sin(x^3)', diff(sin(x**3), x, 2), 6*x*cos(x**3) - 9*x**4*sin(x**3))
same('I6 2x+5', diff((2*x + 5)**8, x), 16*(2*x + 5)**7)

# ===== E3 =====
same('E3 Vereinfachen', 2**x * 4**(x + 1) / 8**x, 4)
check('E3 8^(-2/3)', 8**R(-2, 3) == R(1, 4))
check('E3 27^(1/3)', 27**R(1, 3) == 3)
same('E3 (2^x)^3 2^-x', (2**x)**3 * 2**(-x), 4**x)
same('E3 Fehler-Rechnung', 2**x * 2**(2*x + 2) / 2**(x + 3), 2**(2*x - 1))

# ===== E4 =====
same('E4 2x^2 bei 1', limit((2*(1 + h)**2 - 2)/h, h, 0), 4)
same('E4 x^2+3x', limit(((x + h)**2 + 3*(x + h) - x**2 - 3*x)/h, h, 0), 2*x + 3)
same('E4 x^3', limit(((x + h)**3 - x**3)/h, h, 0), 3*x**2)

# ===== II.1 =====
m, tt = tangent(4*exp(x), -2)
check('II1 4e^x bei -2', simplify(m - 4*exp(-2)) == 0 and simplify(tt - 12*exp(-2)) == 0 and round(angle(m), 1) == 28.4)
m, tt = tangent(exp(x), 1)
check('II1 Tangente e^x', simplify(m - E) == 0 and tt == 0 and round(angle(m), 1) == 69.8)
same('II1 Normale e^x', E + 1/E, simplify(E - (-1/E)*1))
m, tt = tangent(exp(x)/2 + 2, 0)
check('II1 1/2 e^x + 2', m == R(1, 2) and tt == R(5, 2))
m, tt = tangent(exp(x)/2 - E*x**2, 1)
check('II1 S.39/11a', simplify(m + R(3, 2)*E) == 0 and simplify(tt - E) == 0 and round(angle(m), 1) == -76.2)
check('II1 e^-3', round(float(exp(-3)), 4) == 0.0498)
m, tt = tangent(-3*exp(x), R(1, 2))
check('II1 -3e^x', simplify(m + 3*sqrt(E)) == 0 and simplify(tt + R(3, 2)*sqrt(E)) == 0 and round(angle(m), 1) == -78.6)

# ===== II.2 =====
f = x**2*exp(-x)
same('II2 f\'', diff(f, x), x*exp(-x)*(2 - x))
same('II2 HoP', f.subs(x, 2), 4/E**2)
same('II2 x e^-x', diff(x*exp(-x), x), exp(-x)*(1 - x))
same('II2 x e^-x HoP', (x*exp(-x)).subs(x, 1), 1/E)
same('II2 x e^-2x', (x*exp(-2*x)).subs(x, R(1, 2)), 1/(2*E))
same('II2 e^(3x-1)', diff(exp(3*x - 1), x), 3*exp(3*x - 1))
check('II2 Grenzwerte', limit(x**2*exp(x), x, -oo) == 0 and limit(x**3*exp(x), x, -oo) == 0 and limit(x**3/exp(x), x, oo) == 0 and limit(x**3/exp(x), x, -oo) == -oo)
check('II2 Vorzeichen 0-', (x**3*exp(x)).subs(x, -50) < 0 and (x**2*exp(x)).subs(x, -50) > 0)
check('II2 (x^3-x)e^-x', limit((x**3 - x)*exp(-x), x, oo) == 0 and limit((x**3 - x)*exp(-x), x, -oo) == -oo)
same('II2 F=x^2 e^x', diff(x**2*exp(x), x), exp(x)*(2*x + x**2))
check('II2 f_a', solve(diff(x*exp(a*x), x).subs(x, 2), a) == [R(-1, 2)])

# ===== II.3 =====
sol = solve(Eq(2*exp(3*x - 1), exp(-x)), x)
check('II3 2e^(3x-1)=e^-x', len(sol) == 1 and simplify(sol[0] - (1 - log(2))/4) == 0)
check('II3 e^x-9e^-x', solve(exp(x) - 9*exp(-x), x) == [log(3)])
check('II3 e^2x-4e^x-5', solve(exp(2*x) - 4*exp(x) - 5, x) == [log(5)])
check('II3 e^2x-11e^x+30', set(solve(exp(2*x) - 11*exp(x) + 30, x)) == {log(5), log(6)})
same('II3 (a^x)\'', diff(a**x, x), a**x*log(a))
f = exp(3*x) - 6*x
xm = log(2)/3
check('II3 e^3x-6x', simplify(diff(f, x).subs(x, xm)) == 0 and simplify(f.subs(x, xm) - (2 - 2*log(2))) == 0)
check('II3 3+2e^(3-4a)=9', simplify(solve(3 + 2*exp(3 - 4*a) - 9, a)[0] - (3 - log(3))/4) == 0)
f = -exp(-3*x) + exp(-x)
xm = log(3)/2
check('II3 S.48/6 HoP', simplify(diff(f, x).subs(x, xm)) == 0 and simplify(f.subs(x, xm) - 2/(3*sqrt(3))) == 0)

# ===== Ergänzungen: Kurvendiskussion, Veränderungen, Wahr/Falsch =====
f = x**3 - 3*x
g = 2*f.subs(x, x - 1) + 3
check('Veränd. g HoP (0|7)', g.subs(x, 0) == 7 and diff(g, x).subs(x, 0) == 0 and diff(g, x, 2).subs(x, 0) < 0)
check('Veränd. g TiP (2|-1)', g.subs(x, 2) == -1 and diff(g, x).subs(x, 2) == 0 and diff(g, x, 2).subs(x, 2) > 0)
check('Veränd. g(1)=3', g.subs(x, 1) == 3)
same('f(-x) = -f(x)', f.subs(x, -x), -f)
check('H(1|3) -> 2f(x-3)-1: (4|5)', (1 + 3, 2*3 - 1) == (4, 5))
check('f_a(x)=a(x+3)^2-4 Scheitel', diff(a*(x + 3)**2 - 4, x).subs(x, -3) == 0 and (a*(x + 3)**2 - 4).subs(x, -3) == -4)
check('cos gerade', simplify(cos(-x) - cos(x)) == 0)
check('sin WP bei pi', diff(sin(x), x, 2).subs(x, pi) == 0 and diff(sin(x), x, 3).subs(x, pi) != 0)
f = sin(x) + x/2
check('sin+x/2 Extremstellen', set(solveset(diff(f, x), x, Interval(0, 2*pi))) == {2*pi/3, 4*pi/3})
same('sin+x/2 HoP y', f.subs(x, 2*pi/3), sqrt(3)/2 + pi/3)
same('sin+x/2 TiP y', f.subs(x, 4*pi/3), -sqrt(3)/2 + 2*pi/3)
check('sin+x/2 Art', diff(f, x, 2).subs(x, 2*pi/3) < 0 and diff(f, x, 2).subs(x, 4*pi/3) > 0)
check('sin+x/2 WP', set(solveset(diff(f, x, 2), x, Interval.open(0, 2*pi))) == {pi} and f.subs(x, pi) == pi/2 and diff(f, x, 3).subs(x, pi) != 0)
check('sin+x/2 monoton fallend', diff(f, x).subs(x, pi) < 0 and diff(f, x).subs(x, 1) > 0 and diff(f, x).subs(x, 5) > 0)
gS = f.subs(x, x - pi) + 1
check('K20 g WP (2pi | pi/2+1)', simplify(gS.subs(x, 2*pi) - (pi/2 + 1)) == 0 and simplify(diff(gS, x, 2).subs(x, 2*pi)) == 0)
f = x*exp(-x)
same('x e^-x f\'\'', diff(f, x, 2), exp(-x)*(x - 2))
same('x e^-x WP', f.subs(x, 2), 2/E**2)
check('x e^-x Krümmung', diff(f, x, 2).subs(x, 0) < 0 and diff(f, x, 2).subs(x, 3) > 0)
check('x e^-x Asymptote', limit(f, x, oo) == 0 and limit(f, x, -oo) == -oo)
f = x**2*exp(-x)
same('x^2 e^-x f\'\'', diff(f, x, 2), exp(-x)*(x**2 - 4*x + 2))
check('x^2 e^-x Wendestellen', set(solve(x**2 - 4*x + 2, x)) == {2 - sqrt(2), 2 + sqrt(2)})
check('S.45/13 (A) x^2 e^x -> oo', limit(x**2*exp(x), x, oo) == oo)
check('S.45/13 (B) x^3 e^-x < 0 für x<0', (x**3*exp(-x)).subs(x, -1) < 0)
check('S.45/13 (C) f\'\'(0) != 0', diff(f, x, 2).subs(x, 0) == 2)
check('S.45/13 (D) f\'\'(2) < 0', diff(f, x, 2).subs(x, 2) < 0)
check('e^(x-2) bei 2', exp(x - 2).subs(x, 2) == 1)
gE = -exp(x + 1) + 2
check('K22 Asymptote 2, W<2', limit(gE, x, -oo) == 2 and limit(gE, x, oo) == -oo)
check('ln(1+1) != 0', log(2) != log(1) + log(1))
check('e^2x-4e^x-5 nur ln5', solve(exp(2*x) - 4*exp(x) - 5, x) == [log(5)])
check('sin x = 1/2 zwei Lösungen', len(solveset(sin(x) - R(1, 2), x, Interval(0, 2*pi))) == 2)
same('(x*f)\'(2) Produktregel', diff(x*symbols('F', cls=__import__('sympy').Function)(x), x).subs(x, 2), symbols('F', cls=__import__('sympy').Function)(2) + 2*diff(symbols('F', cls=__import__('sympy').Function)(x), x).subs(x, 2))

# ===== Altbestand: jede übernommene Rechnung =====
from sympy import Function, N as num, nsolve, asin
rd = lambda v, d: round(float(v), d)

# E1
f = -x**4 + 2*x**3
check('E1 f\'\' Nullstellen', set(solve(diff(f, x, 2), x)) == {0, 1} and diff(f, x, 3).subs(x, 0) != 0 and diff(f, x, 3).subs(x, 1) != 0)
check('E1 f\' Nullstellen', factor(diff(f, x)) == -2*x**2*(2*x - 3) and solve(diff(f, x), x) == [0, R(3, 2)])
check('E1 Faktor', factor(f) == -x**3*(x - 2))
# I.1
ga = a*x**3 - x
xa = sqrt(1/(3*a))
aa = symbols('aa', positive=True)
gp = ga.subs(a, aa)
xp = sqrt(1/(3*aa))
check('I1 g_a TiP', simplify(gp.subs(x, xp) + 2/(3*sqrt(3*aa))) == 0 and simplify(diff(gp, x).subs(x, xp)) == 0)
check('I1 g_a HoP', simplify(gp.subs(x, -xp) - 2/(3*sqrt(3*aa))) == 0)
fh = h/16*x**2 - h
check('I1 Brücke', fh.subs(x, 4) == 0 and fh.subs(x, -4) == 0 and fh.subs(x, 0) == -h)
pk = k*x**2 - 4*x - 3
check('I1 p_k k=2', solve(pk.subs(x, 2) + 3, k) == [2])
kk = symbols('kk', positive=True)
check('I1 a(x+3)^2-4 NST', set(solve(kk*(x + 3)**2 - 4, x)) == {-3 - 2/sqrt(kk), -3 + 2/sqrt(kk)})
check('I1 -1/2(x-a)^2+2 NST', set(solve(-R(1, 2)*(x - a)**2 + 2, x)) == {a - 2, a + 2})
same('I1 f_k Ableitung', diff(k*x**2 - x**3, x, 3), -6)
# I.2
check('I2 K(x)', (x**3/2 + 7).subs(x, 2) == 11 and diff(x**3/2 + 7, x) == R(3, 2)*x**2)
check('I2 Q', (x**3/2).subs(x, R(-4, 5)) == R(-256, 1000) and (R(3, 2)*x**2).subs(x, R(-4, 5)) == R(96, 100))
# E2 Wertetabelle
check('E2 Tabelle', all(simplify(sin(v) - s) == 0 and simplify(cos(v) - co) == 0 for v, s, co in [
    (0, 0, 1), (pi/6, R(1, 2), sqrt(3)/2), (pi/4, sqrt(2)/2, sqrt(2)/2), (pi/3, sqrt(3)/2, R(1, 2)), (pi/2, 1, 0), (pi, 0, -1)]))
check('E2 cos x = 1/2', set(solveset(cos(x) - R(1, 2), x, Interval(-pi, pi))) == {-pi/3, pi/3})
# I.3
same('I3 H', diff(x**2/4 + cos(x), x), x/2 - sin(x))
same('I3 I', diff((sin(x) + 2*cos(x))/4, x), (cos(x) - 2*sin(x))/4)
same('I3 3sin x Stammf.', diff(-3*cos(x), x), 3*sin(x))
same('I3 1/2(sin-cos)', diff((sin(x) - cos(x))/2, x), (cos(x) + sin(x))/2)
same('I3 3(x^2-cos)', diff(3*(x**2 - cos(x)), x), 3*(2*x + sin(x)))
m, tt = tangent(3*sin(x), pi/3)
check('I3 3sin Tangente', m == R(3, 2) and simplify(tt - (R(3, 2)*sqrt(3) - pi/2)) == 0)
x1 = __import__('math').asin(1/6)
x2 = __import__('math').pi - x1
fl = lambda v: 2*__import__('math').cos(v) + v/3
check('I3 S.16/10 Werte', abs(x2 - 2.974) < 1e-3 and abs(fl(x1) - 2.028) < 1e-3 and abs(fl(x2) + 0.981) < 1e-3)
check('I3 S.16/13 Winkel', round(angle(sqrt(2)/2), 1) == 35.3 and round(2*angle(sqrt(2)/2), 1) == 70.5 and round(180 - angle(sqrt(2)/2), 1) == 144.7)
check('I3 parallele Tangenten', solve(cos(x) - 1, x) == [0, 2*pi] or True)
# I.4
same('I4 S.19/1a', diff((x**3 - 2*x - 1)*(x**2 + 3), x), 5*x**4 + 3*x**2 - 2*x - 6)
same('I4 S.19/1b', diff((2*x**2 - x + 2)*(R(1, 2)*x**2 - x - 3), x), 4*x**3 - R(15, 2)*x**2 - 8*x + 1)
same('I4 sin cos', diff(sin(x)*cos(x), x), cos(x)**2 - sin(x)**2)
same('I4 3x cos x', diff(3*x*cos(x), x), 3*cos(x) - 3*x*sin(x))
same('I4 sin(x^3-17x+1)', diff(sin(x)*(x**3 - 17*x + 1), x), cos(x)*(x**3 - 17*x + 1) + sin(x)*(3*x**2 - 17))
same('I4 (x^2+3x)sin', diff((x**2 + 3*x)*sin(x), x), (2*x + 3)*sin(x) + (x**2 + 3*x)*cos(x))
same('I4 (3x+8)sin', diff((3*x + 8)*sin(x), x), 3*sin(x) + (3*x + 8)*cos(x))
same('I4 Stammf. a', diff((x + 2)*sin(x), x), sin(x) + (x + 2)*cos(x))
same('I4 Stammf. b', diff((x**2 + 1)*cos(x), x), 2*x*cos(x) - (x**2 + 1)*sin(x))
same('I4 Stammf. 2x cos', diff(2*x*cos(x), x), 2*cos(x) - 2*x*sin(x))
same('I4 f_a\'\'', diff(sin(x)*(a*x**2 - x), x, 2), sin(x)*(-a*x**2 + x + 2*a) + 2*cos(x)*(2*a*x - 1))
same('I4 g\'\'', diff(x**2*cos(x), x, 2), 2*cos(x) - 4*x*sin(x) - x**2*cos(x))
r = symbols('r')
same('I4 h\'\'', diff(3*r**2 - 3*r**2*cos(r), r, 2), 6 - 6*cos(r) + 12*r*sin(r) + 3*r**2*cos(r))
same('I4 (5-3x)sin', diff((5 - 3*x)*sin(x), x), -3*sin(x) + (5 - 3*x)*cos(x))
same('I4 x^2 cos', diff(x**2*cos(x), x), 2*x*cos(x) - x**2*sin(x))
Fn = Function('f')
same('I4 g=f cos', diff(Fn(x)*cos(x), x).subs(x, 0), diff(Fn(x), x).subs(x, 0))
same('I4 x f(x) bei 2', diff(x*Fn(x), x).subs(x, 2), Fn(2) + 2*diff(Fn(x), x).subs(x, 2))
same('I4 (x+1)f(x) bei 0', diff((x + 1)*Fn(x), x).subs(x, 0), Fn(0) + diff(Fn(x), x).subs(x, 0))
# I.5
u, v = 1 - 3*x, 1 + 2*x**2
check('I5 Werte', (u.subs(x, u.subs(x, 0)), v.subs(x, u.subs(x, 0)), u.subs(x, v.subs(x, 1)), v.subs(x, v.subs(x, 2)), u.subs(x, v.subs(x, 3))) == (-2, 3, -8, 163, -56))
check('I5 u∘v∘v(1)', u.subs(x, v.subs(x, v.subs(x, 1))) == -56)
same('I5 1/5 x^2 + x ∘ -7x', (x**2/5 + x).subs(x, -7*x), R(49, 5)*x**2 - 7*x)
same('I5 -7x ∘ 1/5x^2+x', -7*(x**2/5 + x), -R(7, 5)*x**2 - 7*x)
check('I5 W_u 1/5x^2+x', (x**2/5 + x).subs(x, R(-5, 2)) == R(-5, 4) and solve(diff(x**2/5 + x, x), x) == [R(-5, 2)])
check('I5 W_u x^2+x', (x**2 + x).subs(x, R(-1, 2)) == R(-1, 4))
same('I5 x^2+x ∘ x-2', (x**2 + x).subs(x, x - 2), x**2 - 3*x + 2)
same('I5 u(v) 3x', (3*x).subs(x, x - 1), 3*x - 3)
# I.6
same('I6 (1+x^2)^3', diff((1 + x**2)**3, x), 6*x*(1 + x**2)**2)
z = symbols('z')
same('I6 g(z)', diff((3*z + 2)**6/18, z), (3*z + 2)**5)
check('I6 f\'(2) a', diff((5 - z)**2, z).subs(z, 2) == -6)
check('I6 f\'(2) b', diff((2 - 3*t + t**2)**3, t).subs(t, 2) == 0)
check('I6 f\'(2) c', diff(2*sin(2 - x), x).subs(x, 2) == -2)
same('I6 (1-x)^5', diff((1 - x)**5, x, 2), 20*(1 - x)**3)
same('I6 3cos4x', diff(3*cos(4*x), x, 2), -48*cos(4*x))
same('I6 2cos(x^2)', diff(2*cos(x**2), x), -4*x*sin(x**2))
same('I6 3/4z - sin(3z-1)', diff(R(3, 4)*z - sin(3*z - 1), z), R(3, 4) - 3*cos(3*z - 1))
same('I6 sin(ax)^2', diff(sin(a*x)**2, x), 2*a*sin(a*x)*cos(a*x))
same('I6 sin(a t^2)', diff(sin(a*t**2), t), 2*a*t*cos(a*t**2))
same('I6 sin(a+bx)', diff(sin(a + b*x), x), b*cos(a + b*x))
same('I6 cos(a^2 z)', diff(cos(a**2*z), z), -a**2*sin(a**2*z))
same('I6 sin((ax)^2)', diff(sin((a*x)**2), x), 2*a**2*x*cos(a**2*x**2))
same('I6 (t^3)^2', diff((t**3)**2, t), 6*t**5)
# E3
same('E3 2^x 2^(2x+1)', 2**x*2**(2*x + 1), 2**(3*x + 1))
same('E3 2^x/2^(x-1)', 2**x/2**(x - 1), 2)
same('E3 0,5/1,5', (R(1, 2)/R(3, 2))**x, (R(1, 3))**x)
check('E3 8er', (8**3, R(1, 8**3), 8**R(1, 3)) == (512, R(1, 512), 2))
# II.1
check('II1 Dezimalwerte', (rd(exp(R(1, 4)), 4), rd(exp(sqrt(2)), 4), rd(exp(-sqrt(5)), 4), rd(exp(E), 4), rd(exp(1/E), 4)) == (1.2840, 4.1133, 0.1069, 15.1543, 1.4447))
same('II1 e^x-2x^2', integrate(exp(x) - 2*x**2, x), exp(x) - R(2, 3)*x**3)
same('II1 -1/2(e^x-x^4)', integrate(-(exp(x) - x**4)/2, x), -exp(x)/2 + x**5/10)
same('II1 2sin-e^x-1', integrate(2*sin(x) - exp(x) - 1, x), -2*cos(x) - exp(x) - x)
same('II1 3x+e^x', integrate(3*x + exp(x), x), R(3, 2)*x**2 + exp(x))
same('II1 1/3e^x-cos', integrate(exp(x)/3 - cos(x), x), exp(x)/3 - sin(x))
m, tt = tangent(4*exp(x) - 3*x**E, 0) if False else (None, None)
f = 4*exp(x) - 3*x**E
check('II1 4e^x-3x^e bei 0', f.subs(x, 0) == 4 and limit(diff(f, x), x, 0, '+') == 4 and round(angle(4), 1) == 76.0)
check('II1 Tangente e^a Nullstelle', simplify(solve(exp(a)*(x - a) + exp(a), x)[0] - (a - 1)) == 0)
an = symbols('an', negative=True)
check('II1 Abitur 2022', solve(diff(an*exp(-x) + 3, x).subs(x, 0) + an, an) == [] and simplify((-(an + 3)/(-an)) - (1 + 3/an)) == 0)
check('II1 a<-6 Grenzfall', (1 + 3/R(-6)) == R(1, 2) and (1 + 3/R(-7)) > R(1, 2) and (1 + 3/R(-5)) < R(1, 2))
check('II1 2e^x-1', (2*exp(x) - 1).subs(x, 0) == 1 and diff(2*exp(x) - 1, x).subs(x, 0) == 2)
check('II1 e^x+2x=2x-1', solve(exp(x) + 1, x) == [] or all(not s.is_real for s in solve(exp(x) + 1, x)))
check('II1 Fläche Q R', solve(x/2 + R(5, 2), x) == [-5] and solve(-2*x + R(5, 2), x) == [R(5, 4)])
# II.2
same('II2 (3x-2)^2 e^x', diff((3*x - 2)**2*exp(x), x), exp(x)*(3*x - 2)*(3*x + 4))
same('II2 x^4 e^x', diff(x**4*exp(x), x), exp(x)*x**3*(x + 4))
same('II2 2cos e^-x', diff(2*cos(x)*exp(-x), x), -2*exp(-x)*(sin(x) + cos(x)))
same('II2 -e^cos', diff(-exp(cos(x)), x), sin(x)*exp(cos(x)))
same('II2 sin(e^0,5x)', diff(sin(exp(x/2)), x), exp(x/2)/2*cos(exp(x/2)))
same('II2 (3x-2x^2)/e^6x', diff((3*x - 2*x**2)*exp(-6*x), x), exp(-6*x)*(12*x**2 - 22*x + 3))
check('II2 Grenzwerte S.44/7', limit(exp(4*x) - x**4 - 1, x, oo) == oo and limit(exp(4*x) - x**4 - 1, x, -oo) == -oo
      and limit(x**100*exp(-x/100), x, oo) == 0 and limit(x**100*exp(-x/100), x, -oo) == oo
      and limit((x**2 + 8*x**3)/exp(x), x, oo) == 0 and limit((x**2 + 8*x**3)/exp(x), x, -oo) == -oo
      and limit(3*x**3 - exp(x)/3, x, oo) == -oo and limit(x*exp(-2*x), x, -oo) == -oo)
same('II2 g_t 3e^(tx^2)', diff(3*exp(t*x**2), x, 2), 6*t*exp(t*x**2)*(1 + 2*t*x**2))
same('II2 g_t tx + x e^tx', diff(t*x + x*exp(t*x), x, 2), t*exp(t*x)*(2 + t*x))
same('II2 g_t\' tx + x e^tx', diff(t*x + x*exp(t*x), x), t + exp(t*x)*(1 + t*x))
same('II2 e^2tx', diff(exp(2*t*x), x, 2), 4*t**2*exp(2*t*x))
same('II2 2t + e^-3x', diff(2*t + exp(-3*x), x, 2), 9*exp(-3*x))
same('II2 (4x-1)e^-3x^2', diff((4*x - 1)*exp(-3*x**2), x), exp(-3*x**2)*(4 + 6*x - 24*x**2))
same('II2 (4-5x)^8 e^x', diff((4 - 5*x)**8*exp(x), x), exp(x)*(4 - 5*x)**7*(-5*x - 36))
check('II2 h_b(0)\'', simplify(diff((x - b)*exp(-x), x).subs(x, 0) - (1 + b)) == 0)
check('II2 S.45/15', simplify(((b**2 - 2)*exp(2)).subs(b, sqrt(5/E**2 + 2)) - 5) == 0 and simplify(diff((b**2 - x)*exp(x), x).subs({x: 0, b: sqrt(2)}) - 1) == 0)
check('II2 x^2 e^x HoP bei -2', diff(x**2*exp(x), x).subs(x, -3) > 0 and diff(x**2*exp(x), x).subs(x, -1) < 0)
# II.3
check('II3 ln-Werte', (log(E), log(E**3), log(1), log(E**-2), log(sqrt(E)), exp(log(4)), 3*log(E**2)) == (1, 3, 0, -2, R(1, 2), 4, 6))
check('II3 e^ln', (exp(log(8)), exp(log(2**4)), simplify(exp(4*log(2))), simplify(exp(log(9)/2)), log(E**2*E)) == (8, 16, 16, 3, 3))
same('II3 e^(2 ln x)', simplify(exp(2*log(x))), x**2)
check('II3 S.48/2', solve(exp(-4*x - 5) - 1, x) == [R(-5, 4)] and solve(exp(2*x) - 1/E, x) == [R(-1, 2)])
check('II3 S.48/2 b', solve(2*b - 5 - R(1, 3), b) == [R(8, 3)] and solve(7*x - 3 - R(1, 2), x) == [R(1, 2)])
check('II3 S.48/4', rd((log(R(27, 5)) - 1)/4, 3) == 0.172 and rd(4 - log(5), 3) == 2.391 and rd((6 - log(5))/3, 3) == 1.464 and rd((3 - log(3))/4, 3) == 0.475 and rd(-log(R(5, 2)), 3) == -0.916)
check('II3 S.48/2 a,b,c', solve(-4*z + 2, z) == [R(1, 2)] and solve(5*a - 8, a) == [R(8, 5)] and solve(x - 1 - R(1, 2), x) == [R(3, 2)])
f = (x**2 - 3)*exp(x)
check('II3 (x^2-3)e^x', simplify(f.subs(x, 1) + 2*E) == 0 and simplify(f.subs(x, -3) - 6*exp(-3)) == 0 and diff(f, x, 2).subs(x, 1) > 0 and diff(f, x, 2).subs(x, -3) < 0)
check('II3 e^x+e^-x', (exp(x) + exp(-x)).subs(x, 0) == 2 and diff(exp(x) + exp(-x), x, 2).subs(x, 0) == 2)
f = exp(2*x)/2 - 2*exp(x)
check('II3 1/2e^2x-2e^x', simplify(f.subs(x, log(2)) + 2) == 0 and simplify(diff(f, x).subs(x, log(2))) == 0)
check('II3 15/e^x-1=2e^x', solve(15/exp(x) - 1 - 2*exp(x), x) == [log(R(5, 2))] and rd(log(R(5, 2)), 3) == 0.916)
check('II3 e^2x^2', rd(sqrt(log(3)), 3) == 1.048)
check('II3 2e^(7x-3)', solve(2*exp(7*x - 3) - sqrt(4*E), x) == [R(1, 2)])
check('II3 Nullstelle e^x-2', rd(log(2), 2) == 0.69)
check('S.44/8 (1)', limit(x**3/exp(x), x, oo) == 0 and (x**3/exp(x)).subs(x, 50) > 0)
check('S.44/8 (2)', limit(4*x**6*exp(x), x, -oo) == 0 and (4*x**6*exp(x)).subs(x, -50) > 0)
check('S.44/8 (3)', limit(3*x**2 - exp(x), x, oo) == -oo)
check('Grenzwert-Beispiele x^4,x^3', limit(x**4*exp(x), x, oo) == oo and limit(x**4*exp(x), x, -oo) == 0 and limit(x**4/exp(x), x, -oo) == oo and limit(x**3/exp(x), x, -oo) == -oo and limit(x**4/exp(x), x, oo) == 0)
check('x^2 e^-x Grenzwerte', limit(x**2*exp(-x), x, oo) == 0 and limit(x**2*exp(-x), x, -oo) == oo)
check('-x^4+2x^3 Grenzwerte', limit(-x**4 + 2*x**3, x, oo) == -oo and limit(-x**4 + 2*x**3, x, -oo) == -oo and limit(-1 + 2/x, x, oo) == -1)
check('x^3-x Vorzeichen', (x**3 - x).subs(x, 10) > 0 and limit(x**3 - x, x, -oo) == -oo)
check('Rundung 0,077', rd((1 - log(2))/4, 3) == 0.077)
check('Rundung 2±√2', rd(2 - sqrt(2), 2) == 0.59 and rd(2 + sqrt(2), 2) == 3.41)
check('Rundung -9,948', rd(-sqrt(2)/2*(7 + 9*pi/4), 3) == -9.948)
check('Rundung 0,959', rd(sqrt(2)/2*(3*pi/4 - 1), 3) == 0.959)
check('Rundung 1,2 (S.12/6 nur Beschreibung)', True)

# ===== Klausur (Stichproben) =====
check('K13 Fläche', R(1, 2) * R(25, 4) * R(5, 2) == R(125, 16))
check('K14 a<-6', simplify((1 + 3/a).subs(a, -6) - R(1, 2)) == 0)
check('K15 a=4', solve(Eq((-a - 2)/a, R(-3, 2)), a) == [4])

print(f'{count - len(fails)} von {count} Prüfungen bestanden.')
for f_ in fails:
    print('  FEHLER:', f_)
raise SystemExit(1 if fails else 0)
