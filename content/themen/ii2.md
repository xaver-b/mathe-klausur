Die e-Funktion lässt sich mit anderen Funktionen durch Addition, Subtraktion, Multiplikation, Division und Verkettung verknüpfen. Gegeben ist dabei eine differenzierbare Funktion $v\colon x \mapsto v(x)$.

### Ableitung

::: satz Multiplikation
$$\begin{aligned} f(x) &= e^x \cdot v(x) \\ \Rightarrow\; f'(x) &= e^x \cdot v(x) + e^x \cdot v'(x) \\ &= e^x \cdot \left(v(x) + v'(x)\right) \end{aligned}$$

Die Nullstellen von $f'$ (und damit mögliche Extremstellen) ergeben sich aus dem Faktor $v(x) + v'(x)$, da $e^x > 0$ ist.
:::

::: satz Verkettung
$$f(x) = e^{v(x)} \quad\Rightarrow\quad f'(x) = e^{v(x)} \cdot v'(x)$$

Das Monotonieverhalten von $f$ wird durch das Monotonieverhalten von $v$ bestimmt, da $e^{v(x)} > 0$ ist.
:::

### Grenzwerte

::: merke Grenzverhalten der e-Funktion
$$\lim_{x \to -\infty} e^x = 0$$

$$\lim_{x \to +\infty} e^x = +\infty$$
:::

::: merke Die e-Funktion dominiert
Für $x \to +\infty$ wächst $e^x$ schneller als jede Potenz $x^n$ ($n \in \mathbb{N}$). Für $e^{-x}$ sind die Richtungen vertauscht.

| Term | $x \to +\infty$ | $x \to -\infty$, $n$ gerade | $x \to -\infty$, $n$ ungerade |
|---|---|---|---|
| $x^n \cdot e^x$ | $+\infty$ | $0^+$ | $0^-$ |
| $\frac{x^n}{e^x} = x^n \cdot e^{-x}$ | $0^+$ | $+\infty$ | $-\infty$ |
| $e^x - x^n$ | $+\infty$ | $-\infty$ | $+\infty$ |

Ein endlicher Grenzwert bedeutet eine waagrechte Asymptote.
:::

::: regel Grenzwerte richtig aufschreiben
1. Unter **jeden Teil** (Faktor, Zähler, Nenner, Summand) schreiben, wogegen er geht.
2. Das Ergebnis angeben und **begründen**, welcher Teil dominiert, z. B. „$e^x$ wächst schneller als jede Potenz“ oder „$e^x$ geht schneller gegen $0$, als $x^3$ wächst“.
3. Geht das Ergebnis gegen $0$, immer angeben, ob $0^+$ oder $0^-$, und über das **Vorzeichen** begründen: $0^+$, wenn der Term dort positiv ist (Annäherung von oben), $0^-$, wenn er negativ ist (von unten).
4. „$\frac{\infty}{\infty}$“, „$0 \cdot \infty$“ und „$\infty - \infty$“ sind **keine Ergebnisse**. Hier entscheidet, welcher Teil dominiert.

Beispiel:

$$\lim_{x \to -\infty} \big(\underbrace{x^3}_{\to -\infty} \cdot \underbrace{e^x}_{\to 0^+}\big) = 0^-$$

$e^x$ geht schneller gegen $0$, als $x^3$ betragsmäßig wächst, also geht das Produkt gegen $0$. Für $x < 0$ ist $x^3 < 0$ und $e^x > 0$, das Produkt ist negativ: $0^-$.
:::

::: beispiel Grenzwerte von $x^4 e^x$, $x^3 e^x$, $\frac{x^4}{e^x}$ und $\frac{x^3}{e^x}$
**Für $x \to +\infty$**

$$\lim_{x \to +\infty} \big(\underbrace{x^4}_{\to +\infty} \cdot \underbrace{e^x}_{\to +\infty}\big) = +\infty$$

$$\lim_{x \to +\infty} \big(\underbrace{x^3}_{\to +\infty} \cdot \underbrace{e^x}_{\to +\infty}\big) = +\infty$$

Beide Faktoren wachsen, das ist nicht unbestimmt.

$$\lim_{x \to +\infty} \frac{\overbrace{x^4}^{\to +\infty}}{\underbrace{e^x}_{\to +\infty}} = 0^+$$

$$\lim_{x \to +\infty} \frac{\overbrace{x^3}^{\to +\infty}}{\underbrace{e^x}_{\to +\infty}} = 0^+$$

Der Nenner $e^x$ wächst schneller als jede Potenz. Zähler und Nenner sind positiv, also $0^+$.

**Für $x \to -\infty$**

$$\lim_{x \to -\infty} \big(\underbrace{x^4}_{\to +\infty} \cdot \underbrace{e^x}_{\to 0^+}\big) = 0^+$$

$e^x$ dominiert. $x^4 > 0$ und $e^x > 0$, also $0^+$.

$$\lim_{x \to -\infty} \big(\underbrace{x^3}_{\to -\infty} \cdot \underbrace{e^x}_{\to 0^+}\big) = 0^-$$

$e^x$ dominiert. $x^3 < 0$ und $e^x > 0$, also $0^-$.

$$\lim_{x \to -\infty} \frac{\overbrace{x^4}^{\to +\infty}}{\underbrace{e^x}_{\to 0^+}} = +\infty$$

$$\lim_{x \to -\infty} \frac{\overbrace{x^3}^{\to -\infty}}{\underbrace{e^x}_{\to 0^+}} = -\infty$$

Der Zähler wird betragsmäßig groß und wird durch eine immer kleinere positive Zahl geteilt. Das Vorzeichen kommt vom Zähler.
:::

::: beispiel Fehler beim Grenzwert finden (Buch S. 44/8)
- „$\lim\limits_{x \to +\infty} \frac{x^3}{e^x} = \frac{\infty}{\infty} = 1$“ ist falsch. „$\frac{\infty}{\infty}$“ ist unbestimmt. Der Nenner wächst schneller, richtig ist $0^+$.
- „$\lim\limits_{x \to -\infty} \left(4x^6 \cdot e^x\right) = +\infty$“ ist falsch. $4x^6 \to +\infty$, aber $e^x \to 0^+$ dominiert. Beide Faktoren sind positiv, richtig ist $0^+$.
- „$\lim\limits_{x \to +\infty} \left(3x^2 - e^x\right) = \infty - \infty = 0$“ ist falsch. „$\infty - \infty$“ ist unbestimmt. $e^x$ wächst schneller, richtig ist $-\infty$.
:::

::: beispiel $f(x) = x \cdot e^{-x}$
Produkt- und Kettenregel:

$$f'(x) = e^{-x} - x \cdot e^{-x} = e^{-x}(1 - x)$$

$f'(x) = 0 \Rightarrow x = 1$. $f'$ wechselt dort von $+$ nach $-$, also Hochpunkt $\left(1 \;\middle|\; \frac{1}{e}\right)$.

**Monotonie:** Da $e^{-x} > 0$, entscheidet $1 - x$: streng monoton steigend in $]-\infty; 1]$, fallend in $[1; \infty[$.

**Wendepunkt**

$$f''(x) = -e^{-x}(1 - x) - e^{-x} = e^{-x}(x - 2)$$

$f''(x) = 0 \Rightarrow x = 2$ mit Vorzeichenwechsel von $-$ nach $+$. Wendepunkt $\left(2 \;\middle|\; \frac{2}{e^2}\right)$.

**Krümmung:** rechtsgekrümmt in $]-\infty; 2]$, linksgekrümmt in $[2; \infty[$.

**Grenzwerte**

$$\lim_{x \to +\infty} \big(\underbrace{x}_{\to +\infty} \cdot \underbrace{e^{-x}}_{\to 0^+}\big) = 0^+$$

$e^{-x}$ dominiert, und für $x > 0$ sind beide Faktoren positiv. Die $x$-Achse ist waagrechte Asymptote.

$$\lim_{x \to -\infty} \big(\underbrace{x}_{\to -\infty} \cdot \underbrace{e^{-x}}_{\to +\infty}\big) = -\infty$$
:::

::: beispiel $f(x) = x^2 \cdot e^{-x}$
$$f'(x) = 2x \cdot e^{-x} - x^2 \cdot e^{-x} = x \cdot e^{-x}(2 - x)$$

Nullstellen $x = 0$ und $x = 2$. Vorzeichen von $f'$: $-\,|\,+\,|\,-$, also Tiefpunkt $(0 \mid 0)$ und Hochpunkt $\left(2 \;\middle|\; \frac{4}{e^2}\right)$.

**Wendestellen:** Es ist $f''(x) = e^{-x}(x^2 - 4x + 2)$. Aus $x^2 - 4x + 2 = 0$ folgt $x = 2 \pm \sqrt{2}$. Dazwischen ist $f''(x) < 0$ (rechtsgekrümmt), außerhalb linksgekrümmt.
:::

::: beispiel Aussagen zu einem Graphen beurteilen (Buch S. 45/13)
Der Graph von $f$ kommt von links oben, berührt die $x$-Achse im Ursprung, hat für $x > 0$ einen Hochpunkt und nähert sich danach der $x$-Achse.

- „$f(x) = x^2 \cdot e^x$“ ist **falsch**: Für $x \to +\infty$ ginge $x^2 e^x$ gegen $+\infty$, der Graph geht aber gegen $0$.
- „$f(x) = x^3 \cdot e^{-x}$“ ist **falsch**: Für $x < 0$ wäre $x^3 e^{-x}$ negativ, der Graph liegt aber oberhalb der $x$-Achse.
- „$x = 0$ ist eine Extremstelle von $f'$“ ist **falsch**: Extremstellen von $f'$ sind Wendestellen von $f$. Bei $x = 0$ hat $G_f$ einen Tiefpunkt und ist dort linksgekrümmt.
- „$f''(x) > 0$ für $x > 0$“ ist **falsch**: Beim Hochpunkt ist $G_f$ rechtsgekrümmt, dort ist $f''(x) < 0$.

Ein möglicher Term ist $f(x) = x^2 \cdot e^{-x}$: doppelte Nullstelle bei $0$, positiv, und

$$\lim_{x \to +\infty} \big(\underbrace{x^2}_{\to +\infty} \cdot \underbrace{e^{-x}}_{\to 0^+}\big) = 0^+$$

$$\lim_{x \to -\infty} \big(\underbrace{x^2}_{\to +\infty} \cdot \underbrace{e^{-x}}_{\to +\infty}\big) = +\infty$$
:::

::: fehler
- Bei Grenzwerten nur das Ergebnis hinschreiben. Jeder Teil braucht seinen Pfeil, und bei $0$ fehlt sonst $0^+$ oder $0^-$ mit Begründung.
- „$\frac{\infty}{\infty} = 1$“ oder „$\infty - \infty = 0$“ schreiben. Das sind unbestimmte Ausdrücke.
- Bei $e^{-x}$ sind die Richtungen vertauscht: $e^{-x} \to 0$ für $x \to +\infty$.
- Die innere Ableitung im Exponenten nicht vergessen: $\left(e^{-2x}\right)' = -2e^{-2x}$.
- $e^x$ wird nie null. Bei $f'(x) = 0$ nur den anderen Faktor null setzen.
:::
