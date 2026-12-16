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

# ===== Klausur (Stichproben) =====
check('K13 Fläche', R(1, 2) * R(25, 4) * R(5, 2) == R(125, 16))
check('K14 a<-6', simplify((1 + 3/a).subs(a, -6) - R(1, 2)) == 0)
check('K15 a=4', solve(Eq((-a - 2)/a, R(-3, 2)), a) == [4])

print(f'{count - len(fails)} von {count} Prüfungen bestanden.')
for f_ in fails:
    print('  FEHLER:', f_)
raise SystemExit(1 if fails else 0)
