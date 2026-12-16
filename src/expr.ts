// Kleiner Ausdrucksparser für die Schaubilder (statt einer großen Bibliothek).
// Unterstützt: + - * / ^, Klammern, unäres Minus, Zahlen mit Punkt,
// Variablen, Konstanten e und pi, Funktionen sin cos tan exp ln log sqrt abs.
type Node = (s: Record<string, number>) => number;

const FN: Record<string, (x: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log,
  sqrt: Math.sqrt,
  abs: Math.abs,
};

export function compileExpr(src: string): Node {
  let i = 0;
  const s = src.replace(/\s+/g, '');
  const peek = () => s[i];
  const eat = (c: string) => (s[i] === c ? (i++, true) : false);

  function primary(): Node {
    if (eat('(')) {
      const n = sum();
      if (!eat(')')) throw new Error(`")" erwartet in ${src}`);
      return n;
    }
    const num = /^\d+(\.\d+)?/.exec(s.slice(i));
    if (num) {
      i += num[0].length;
      const v = parseFloat(num[0]);
      return () => v;
    }
    const id = /^[a-zA-Z_][a-zA-Z_0-9]*/.exec(s.slice(i));
    if (id) {
      i += id[0].length;
      const name = id[0];
      if (FN[name] && peek() === '(') {
        const f = FN[name];
        const arg = primary();
        return (sc) => f(arg(sc));
      }
      if (name === 'e') return () => Math.E;
      if (name === 'pi') return () => Math.PI;
      return (sc) => (name in sc ? sc[name] : NaN);
    }
    throw new Error(`Unerwartetes Zeichen "${peek()}" in ${src}`);
  }
  function unary(): Node {
    if (eat('-')) {
      const n = unary();
      return (sc) => -n(sc);
    }
    if (eat('+')) return unary();
    return power();
  }
  function power(): Node {
    const b = primary();
    if (eat('^')) {
      const e = unary(); // rechtsassoziativ, erlaubt x^-2
      return (sc) => Math.pow(b(sc), e(sc));
    }
    return b;
  }
  function product(): Node {
    let n = unary();
    for (;;) {
      if (eat('*')) {
        const a = n, b = unary();
        n = (sc) => a(sc) * b(sc);
      } else if (eat('/')) {
        const a = n, b = unary();
        n = (sc) => a(sc) / b(sc);
      } else return n;
    }
  }
  function sum(): Node {
    let n = product();
    for (;;) {
      if (eat('+')) {
        const a = n, b = product();
        n = (sc) => a(sc) + b(sc);
      } else if (eat('-')) {
        const a = n, b = product();
        n = (sc) => a(sc) - b(sc);
      } else return n;
    }
  }
  const root = sum();
  if (i !== s.length) throw new Error(`Rest "${s.slice(i)}" in ${src}`);
  return root;
}
