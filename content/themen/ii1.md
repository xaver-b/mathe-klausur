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
:::
