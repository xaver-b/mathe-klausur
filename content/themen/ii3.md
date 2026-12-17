Gesucht ist die Nullstelle von $f(x) = e^x - 2$. Graphisch liest man $x \approx 0{,}69$ ab. Rechnerisch führt $f(x) = 0$ auf $e^x = 2$. Diese Art von Gleichung heißt **Exponentialgleichung**. Sie hat genau eine Lösung, den Logarithmus von $2$ zur Basis $e$.

::: definition Natürlicher Logarithmus
Die Lösung der Exponentialgleichung $e^x = b$ mit $b \in \mathbb{R}^+$ heißt **natürlicher Logarithmus** von $b$:

$$e^x = b \quad\Leftrightarrow\quad x = \ln b \;(= \log_e b)$$

Der natürliche Logarithmus von $b$ ist also der Exponent, mit dem man $e$ potenzieren muss, um $b$ zu erhalten.
:::

::: merke Allgemein: Logarithmus zur Basis $a$
$a^x = b \;\Leftrightarrow\; x = \log_a b$ (mit $a > 0$, $a \neq 1$, $b > 0$). Beispiel: $2^3 = 8 \;\Leftrightarrow\; 3 = \log_2 8$.
:::

::: merke Es gilt
$$\begin{gathered} e^{\ln x} = x \quad (x > 0) \\ \ln\left(e^x\right) = x \\ \ln\left(b^x\right) = x \cdot \ln b \end{gathered}$$

Besondere Werte: $\ln 1 = 0$, da $e^0 = 1$, und $\ln e = 1$, da $e^1 = e$.
:::

::: regel Rechenregeln ($u, v > 0$; $a > 0$, $a \neq 1$)
| Regel | |
|---|---|
| $\log_a(u \cdot v) = \log_a u + \log_a v$ | Produkt |
| $\log_a\left(\frac{u}{v}\right) = \log_a u - \log_a v$ | Quotient |
| $\log_a\left(u^p\right) = p \cdot \log_a u$ | Potenz |
| $\log_a u = \frac{\ln u}{\ln a}$ | Basiswechsel |
:::

::: regel Exponentialgleichungen lösen
1. Die Gleichung so umformen, dass auf einer Seite nur die Potenz zur Basis $e$ steht.
2. Beide Seiten logarithmieren und $\ln\left(e^{\ldots}\right) = \ldots$ benutzen.
3. Nach $x$ auflösen.
:::

::: regel Substitution
Kommen $e^{2x}$ und $e^x$ in einer Gleichung vor, setzt man $u = e^x$, also $e^{2x} = u^2$. Die quadratische Gleichung lösen, Lösungen $u \leq 0$ verwerfen und zurück: $x = \ln u$.
:::

::: merke Ableitung von $a^x$
Wegen $a^x = e^{x \cdot \ln a}$ gilt $\left(a^x\right)' = a^x \cdot \ln a$.
:::

::: beispiel $2 \cdot e^{3x - 1} = e^{-x}$
Beide Seiten durch $e^{-x}$ teilen, dann durch $2$:

$$2e^{4x - 1} = 1 \;\Rightarrow\; e^{4x - 1} = \frac{1}{2}$$

Logarithmieren:

$$\begin{aligned} 4x - 1 &= \ln\frac{1}{2} = -\ln 2 \\ \Rightarrow\; x &= \frac{1}{4}(1 - \ln 2) \approx 0{,}077 \end{aligned}$$
:::

::: beispiel $e^{2x} - 11e^x + 30 = 0$
Mit $u = e^x$: $u^2 - 11u + 30 = 0$, also $(u - 5)(u - 6) = 0$ und $u = 5$ oder $u = 6$. Beide sind positiv, also $x = \ln 5$ oder $x = \ln 6$.
:::

::: regel Kurvendiskussion von e-Funktionen
1. **Ausklammern.** Den e-Faktor ausklammern, z. B. $f(x) = e^{2x} - 2e^x = e^x\left(e^x - 2\right)$.
2. **Satz vom Nullprodukt.** Da $e^x > 0$ für alle $x$, wird dieser Faktor nie null. Nur der andere Faktor liefert Nullstellen: $e^x - 2 = 0 \Rightarrow x = \ln 2$.
3. **Vorzeichen.** Das Vorzeichen von $f'$ bzw. $f''$ bestimmt nur der Faktor ohne $e$. Daraus eine Monotonie- bzw. Krümmungstabelle aufstellen.
4. **Grenzwerte.** Unter jeden Faktor schreiben, wogegen er geht, z. B. $\lim\limits_{x \to -\infty} \big(\underbrace{e^x}_{\to 0^+} \cdot \underbrace{(e^x - 2)}_{\to -2}\big) = 0^-$.
5. **Wertemenge.** Aus globalem Extremum und Grenzwerten ablesen. Werte, die nur angenähert werden, gehören nicht dazu, z. B. $W = ]0; 1]$ für $e^{-x^2}$.
:::

::: fehler
- Nicht durch $x^2$ oder $x$ teilen, sondern ausklammern. Sonst geht die Nullstelle $x = 0$ verloren.
- $\ln(u + v) \neq \ln u + \ln v$. Für Summen gibt es keine Regel.
- $\ln 0$ und $\ln$ von negativen Zahlen gibt es nicht.
- Erst die e-Potenz isolieren, dann logarithmieren.
:::
