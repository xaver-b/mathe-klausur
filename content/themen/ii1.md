::: herleitung Die besondere Basis $e$
Für die allgemeine Exponentialfunktion $f(x) = a^x$ mit $a \in \mathbb{R}^+\setminus\{1\}$ liefert die h-Methode

$$\begin{aligned} f'(x) &= \lim_{h \to 0} \frac{a^{x+h} - a^x}{h} \\ &= a^x \cdot \lim_{h \to 0} \frac{a^h - 1}{h} \\ &= f(x) \cdot f'(0) \end{aligned}$$

Für jedes $a$ hat $f'(0)$ einen anderen Wert. Ist für eine bestimmte Basis $\lim_{h \to 0} \frac{a^h - 1}{h} = 1$, also $f'(0) = 1$, so stimmt die Exponentialfunktion mit ihrer Ableitung überein.

Setzt man $h = \frac{1}{n}$ und lässt $n \to \infty$ gehen, muss für große $n$ gelten:

$$\begin{aligned} \frac{a^{\frac{1}{n}} - 1}{\frac{1}{n}} &\approx 1 \\ \Rightarrow\; a^{\frac{1}{n}} &\approx 1 + \frac{1}{n} \\ \Rightarrow\; a &\approx \left(1 + \frac{1}{n}\right)^n \end{aligned}$$

Also ist

$$\begin{aligned} a &= \lim_{n \to \infty} \left(1 + \frac{1}{n}\right)^n \\ &= 2{,}718281828\ldots = e \end{aligned}$$
:::

::: definition
Die Zahl $e = 2{,}718281828\ldots$ heißt **Eulersche Zahl**, sie ist irrational. Die Exponentialfunktion mit der Basis $e$

$$f\colon x \mapsto e^x$$

heißt **natürliche Exponentialfunktion** oder kurz **e-Funktion**.
:::

::: satz
$$\begin{aligned} f(x) &= e^x \\ f'(x) &= e^x \\ F(x) &= e^x + c \end{aligned}$$

In jedem Punkt ist der Funktionswert gleich der Steigung der Tangente. Insbesondere ist $f'(0) = 1$.
:::

::: merke Eigenschaften von $f(x) = e^x$
- $D = \mathbb{R}$, $W = \mathbb{R}^+ = \left]0; \infty\right[$
- keine Nullstellen, keine Symmetrie
- $f(0) = 1$: $G_f$ schneidet die $y$-Achse in $(0 \mid 1)$. $f(1) = e$: $G_f$ geht durch $(1 \mid e)$.
- $f'(x) = e^x > 0$: streng monoton steigend in $\mathbb{R}$, keine Extremstellen
- $f''(x) = e^x > 0$: linksgekrümmt in $\mathbb{R}$, keine Wendestellen
- $\lim_{x \to -\infty} e^x = 0$: die $x$-Achse ist waagrechte Asymptote. $\lim_{x \to +\infty} e^x = +\infty$.
:::

::: regel Graphen verändern
| Term | Wirkung auf $G_{e^x}$ |
|---|---|
| $e^x + c$ | Verschiebung um $c$ in $y$-Richtung |
| $e^{x - c}$ | Verschiebung um $c$ in positive $x$-Richtung |
| $a \cdot e^x$ ($a > 0$) | Streckung in $y$-Richtung mit Faktor $a$ |
| $e^{-x}$ | Spiegelung an der $y$-Achse |
| $-e^x$ | Spiegelung an der $x$-Achse |
:::

::: merke Spiegelung an den Koordinatenachsen
| Spiegelung | neuer Term | Punkt $(x \mid y)$ wird zu |
|---|---|---|
| an der $x$-Achse | $g(x) = -f(x)$ | $(x \mid -y)$ |
| an der $y$-Achse | $g(x) = f(-x)$ | $(-x \mid y)$ |
| am Ursprung | $g(x) = -f(-x)$ | $(-x \mid -y)$ |

**An der $x$-Achse** ($y$-Werte wechseln das Vorzeichen):
- Hochpunkt wird Tiefpunkt und umgekehrt, $H(x_0 \mid y_0) \to T(x_0 \mid -y_0)$.
- steigend wird fallend, linksgekrümmt wird rechtsgekrümmt.
- Asymptote $y = d$ wird $y = -d$, $W = \left]d; \infty\right[$ wird $\left]-\infty; -d\right[$.
- Nullstellen bleiben gleich, $S_y(0 \mid f(0))$ wird $(0 \mid -f(0))$.

**An der $y$-Achse** ($x$-Werte wechseln das Vorzeichen):
- Hochpunkt bleibt Hochpunkt, $H(x_0 \mid y_0) \to H(-x_0 \mid y_0)$.
- steigend wird fallend, die Krümmung bleibt.
- Die Grenzwerte für $x \to +\infty$ und $x \to -\infty$ tauschen: Asymptote $y = d$ für $x \to -\infty$ wird $y = d$ für $x \to +\infty$.
- Wertemenge und $S_y$ bleiben gleich, Nullstelle $x_0$ wird $-x_0$.

**Am Ursprung** = an der $x$-Achse **und** an der $y$-Achse: Hochpunkt wird Tiefpunkt, die Monotonie bleibt, die Krümmung kehrt sich um, Grenzwerte tauschen und wechseln das Vorzeichen.

**Mit Verschiebung kombiniert: Reihenfolge beachten!**
- $-e^x + 3$: erst an der $x$-Achse spiegeln, dann um $3$ nach oben. Asymptote $y = 3$.
- $-(e^x + 3) = -e^x - 3$: erst um $3$ nach oben, dann spiegeln. Asymptote $y = -3$.
- $e^{-(x - 2)} = e^{-x + 2}$: erst an der $y$-Achse spiegeln, dann um $2$ nach rechts. Aus $(0 \mid 1)$ wird $(2 \mid 1)$.
- $e^{-x - 2} = e^{-(x + 2)}$: erst an der $y$-Achse spiegeln, dann um $2$ nach **links**.
:::

::: beispiel $f(x) = e^x - 2$ an der $x$-Achse, an der $y$-Achse und am Ursprung spiegeln
| | $f(x) = e^x - 2$ | $-f(x) = -e^x + 2$ | $f(-x) = e^{-x} - 2$ | $-f(-x) = -e^{-x} + 2$ |
|---|---|---|---|---|
| Asymptote | $y = -2$ für $x \to -\infty$ | $y = 2$ für $x \to -\infty$ | $y = -2$ für $x \to +\infty$ | $y = 2$ für $x \to +\infty$ |
| $W$ | $\left]-2; \infty\right[$ | $\left]-\infty; 2\right[$ | $\left]-2; \infty\right[$ | $\left]-\infty; 2\right[$ |
| $S_y$ | $(0 \mid -1)$ | $(0 \mid 1)$ | $(0 \mid -1)$ | $(0 \mid 1)$ |
| Nullstelle | $x = \ln 2$ | $x = \ln 2$ | $x = -\ln 2$ | $x = -\ln 2$ |
| Monotonie | steigend | fallend | fallend | steigend |
| Krümmung | links | rechts | links | rechts |

Nullstelle von $f$: $e^x - 2 = 0 \Rightarrow e^x = 2 \Rightarrow x = \ln 2 \approx 0{,}69$.

Grenzwerte von $f$ (wegen $e^x > 0$ geht $e^x$ für $x \to -\infty$ gegen $0^+$, also nähert sich $G_f$ der Asymptote von oben):

$$\lim\limits_{x \to +\infty} \big(\underbrace{e^x}_{\to +\infty} - 2\big) = +\infty$$

$$\lim\limits_{x \to -\infty} \big(\underbrace{e^x}_{\to 0^+} - 2\big) = -2$$

An der $x$-Achse gespiegelt ($-e^x$ ist negativ, geht also gegen $0^-$, $G$ nähert sich $y = 2$ von unten):

$$\lim\limits_{x \to +\infty} \big(\underbrace{-e^x}_{\to -\infty} + 2\big) = -\infty$$

$$\lim\limits_{x \to -\infty} \big(\underbrace{-e^x}_{\to 0^-} + 2\big) = 2$$

An der $y$-Achse gespiegelt (die Grenzwerte tauschen):

$$\lim\limits_{x \to +\infty} \big(\underbrace{e^{-x}}_{\to 0^+} - 2\big) = -2$$

$$\lim\limits_{x \to -\infty} \big(\underbrace{e^{-x}}_{\to +\infty} - 2\big) = +\infty$$

Am Ursprung gespiegelt:

$$\lim\limits_{x \to +\infty} \big(\underbrace{-e^{-x}}_{\to 0^-} + 2\big) = 2$$

$$\lim\limits_{x \to -\infty} \big(\underbrace{-e^{-x}}_{\to -\infty} + 2\big) = -\infty$$
:::

::: beispiel Hoch- und Tiefpunkt nach Spiegelung
$G_f$ hat den Hochpunkt $H(1 \mid 3)$.
- an der $x$-Achse: Tiefpunkt $T(1 \mid -3)$
- an der $y$-Achse: Hochpunkt $H(-1 \mid 3)$
- am Ursprung: Tiefpunkt $T(-1 \mid -3)$
:::

::: beispiel Tangente und Normale an $f(x) = e^x$ bei $x_0 = 1$
$f(1) = e$ und $m = f'(1) = e$.

$$e = e \cdot 1 + t \;\Rightarrow\; t = 0$$

Tangente: $y = e \cdot x$. Steigungswinkel: $\tan\alpha = e$, also $\alpha \approx 69{,}8^\circ$.

Normale: $m_N = -\frac{1}{e}$ und $e = -\frac{1}{e} \cdot 1 + t$, also

$$y = -\frac{1}{e}x + e + \frac{1}{e}$$
:::

::: beispiel $g(x) = 3 - e^x$
Spiegelung von $G_{e^x}$ an der $x$-Achse, dann Verschiebung um $3$ nach oben. $W = \left]-\infty; 3\right[$, Asymptote $y = 3$ für $x \to -\infty$.
:::

::: fehler
- $e^x = 0$ oder $e^x = -1$ hat keine Lösung, denn $e^x > 0$.
- Exakt mit $e$ rechnen ($e^2$, $\frac{1}{e}$, $\sqrt{e}$), nur den Steigungswinkel runden.
- $f''(x) = e^x > 0$ heißt **links**gekrümmt.
- $f(-x)$ heißt: **jedes** $x$ durch $(-x)$ ersetzen. Bei $f(x) = e^{x-2}$ ist $f(-x) = e^{-x-2}$, nicht $e^{-x+2}$.
- $-f(x)$ heißt: den **ganzen** Term mal $(-1)$. Bei $f(x) = e^x + 3$ ist $-f(x) = -e^x - 3$, nicht $-e^x + 3$.
- Bei der Spiegelung an der $y$-Achse bleibt ein Hochpunkt ein Hochpunkt. Nur an der $x$-Achse (und am Ursprung) wird er zum Tiefpunkt.
:::
