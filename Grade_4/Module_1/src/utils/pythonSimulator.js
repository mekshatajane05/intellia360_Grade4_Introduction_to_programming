/**
 * Safe Educational Python Simulator — Intellia360 Grade 4, Module 1
 *
 * Intentionally scoped to Grade 4 Module 1 commands ONLY:
 * - print("text") / print('text')
 * - print("Hello", name) / print("Hello " + name)
 * - name = input("What is your name?")
 *
 * Never uses eval() or Function(). Clearly distinguishes simulated execution
 * from a full Python interpreter.
 */

/**
 * Unquotes a simple string literal ("..." or '...').
 * @param {string} raw
 * @returns {{ ok: boolean, value?: string, error?: string }}
 */
function parseStringLiteral(raw) {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2)
  ) {
    return { ok: true, value: trimmed.slice(1, -1) };
  }
  return {
    ok: false,
    error: 'Remember to wrap words in quotation marks like "Hello!" so Python knows it is text.',
  };
}

/**
 * Splits top-level comma-separated arguments respecting quotes.
 * @param {string} inner
 * @returns {string[]}
 */
function splitArgs(inner) {
  const args = [];
  let current = '';
  let quoteChar = null;

  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if ((ch === '"' || ch === "'") && inner[i - 1] !== '\\') {
      if (quoteChar === ch) {
        quoteChar = null;
      } else if (!quoteChar) {
        quoteChar = ch;
      }
      current += ch;
    } else if (ch === ',' && !quoteChar) {
      args.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim() !== '') {
    args.push(current.trim());
  }
  return args;
}

/**
 * Evaluates a single Grade 4 print(...) line against a simple variables dictionary.
 * @param {string} line
 * @param {Record<string, string>} vars
 * @returns {{ ok: boolean, output?: string, error?: string }}
 */
export function evaluatePrintLine(line, vars = {}) {
  const trimmed = line.trim();

  if (/^Print\s*\(/.test(trimmed)) {
    return {
      ok: false,
      error: 'Almost! Python commands are lowercase. Write print(...) with a small "p".',
    };
  }

  if (/^print\b/.test(trimmed) && !trimmed.includes('(')) {
    return {
      ok: false,
      error: 'Oops! print needs round parentheses () around what you want to show.',
    };
  }

  const match = trimmed.match(/^print\s*\(([\s\S]*)\)$/);
  if (!match) {
    return {
      ok: false,
      error: 'Check your brackets! Make sure print(...) opens with "(" and closes with ")".',
    };
  }

  const inner = match[1].trim();
  if (!inner) {
    return {
      ok: false,
      error: 'Your print() command is empty! Put a message inside quotes, like print("Hi Pip!").',
    };
  }

  const args = splitArgs(inner);
  const renderedParts = [];

  for (const arg of args) {
    if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(arg)) {
      if (Object.prototype.hasOwnProperty.call(vars, arg)) {
        renderedParts.push(vars[arg]);
      } else {
        return {
          ok: false,
          error: `Python does not know "${arg}" yet. Did you forget quotes around "${arg}" or forget input()?`,
        };
      }
    } else if (/^\d+$/.test(arg)) {
      renderedParts.push(arg);
    } else if (/^\d+\s*\+\s*\d+$/.test(arg)) {
      const [a, b] = arg.split('+').map((n) => Number.parseInt(n.trim(), 10));
      renderedParts.push(String(a + b));
    } else if (arg.includes('+') && !arg.startsWith('"') && !arg.startsWith("'")) {
      return {
        ok: false,
        error: 'Start with a quoted greeting like "Hello " + name, or use a comma: print("Hello", name).',
      };
    } else if (/^["'][^"']*["']\s*\+\s*[a-zA-Z_][a-zA-Z0-9_]*$/.test(arg)) {
      const [, strPart, varPart] = arg.match(/^(["'][^"']*["'])\s*\+\s*([a-zA-Z_][a-zA-Z0-9_]*)$/);
      const parsed = parseStringLiteral(strPart);
      if (!parsed.ok) return parsed;
      if (!Object.prototype.hasOwnProperty.call(vars, varPart)) {
        return {
          ok: false,
          error: `Python needs ${varPart} = input(...) before using ${varPart} in print().`,
        };
      }
      renderedParts.push(parsed.value + vars[varPart]);
    } else {
      const parsed = parseStringLiteral(arg);
      if (!parsed.ok) return parsed;
      renderedParts.push(parsed.value);
    }
  }

  return { ok: true, output: renderedParts.join(' ') };
}

/**
 * Evaluates a single-line or 2-line Greeting Bot program safely.
 *
 * @param {string} code
 * @param {{ userInput?: string }} [options]
 * @returns {{
 *   ok: boolean,
 *   outputs: string[],
 *   promptAsked: string | null,
 *   steps: Array<{ line: string, explanation: string }>,
 *   error?: string
 * }}
 */
export function runEducationalPython(code, { userInput = '' } = {}) {
  const lines = String(code || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));

  if (lines.length === 0) {
    return {
      ok: false,
      outputs: [],
      promptAsked: null,
      steps: [],
      error: 'Write at least one Python command to run!',
    };
  }

  const vars = {};
  const outputs = [];
  const steps = [];
  let promptAsked = null;

  for (const line of lines) {
    // Check assignment with input(): varName = input("...")
    const inputAssign = line.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*input\s*\(([\s\S]*)\)$/);
    if (inputAssign) {
      const [, varName, promptRaw] = inputAssign;
      let promptText = '';
      if (promptRaw.trim() !== '') {
        const parsedPrompt = parseStringLiteral(promptRaw);
        if (!parsedPrompt.ok) {
          return { ok: false, outputs, promptAsked, steps, error: parsedPrompt.error };
        }
        promptText = parsedPrompt.value;
      }

      if (!userInput || userInput.trim() === '') {
        return {
          ok: false,
          outputs,
          promptAsked: promptText || 'Enter your answer:',
          steps,
          error: 'Type your name in the input box so input() can remember it!',
        };
      }

      const cleanVal = userInput.trim();
      vars[varName] = cleanVal;
      promptAsked = promptText;
      steps.push({
        line,
        explanation: `Python asked "${promptText || 'a question'}" and saved "${cleanVal}" inside ${varName}.`,
      });
      continue;
    }

    if (/^[a-zA-Z_][a-zA-Z0-9_]*\s*=\s*Input\s*\(/i.test(line) && !/input\s*\(/.test(line)) {
      return {
        ok: false,
        outputs,
        promptAsked,
        steps,
        error: 'Remember: input() uses a lowercase "i" in Python.',
      };
    }

    // Check simple variable assignment: varName = "text" or varName = 42
    const simpleAssign = line.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+)$/);
    if (simpleAssign && !/^input\s*\(/i.test(simpleAssign[2].trim())) {
      const [, varName, rhs] = simpleAssign;
      const rhsTrim = rhs.trim();
      if (/^\d+$/.test(rhsTrim)) {
        vars[varName] = rhsTrim;
        steps.push({
          line,
          explanation: `Python stored the number ${rhsTrim} inside the variable "${varName}".`,
        });
        continue;
      }
      const parsedStr = parseStringLiteral(rhsTrim);
      if (parsedStr.ok) {
        vars[varName] = parsedStr.value;
        steps.push({
          line,
          explanation: `Python stored "${parsedStr.value}" inside the variable "${varName}".`,
        });
        continue;
      }
    }

    if (/^print/i.test(line)) {
      const result = evaluatePrintLine(line, vars);
      if (!result.ok) {
        return { ok: false, outputs, promptAsked, steps, error: result.error };
      }
      outputs.push(result.output);
      steps.push({
        line,
        explanation: `Python showed "${result.output}" on the screen!`,
      });
      continue;
    }

    return {
      ok: false,
      outputs,
      promptAsked,
      steps,
      error: `Pip only knows print(...) and name = input(...) in Module 1. Check line: "${line}"`,
    };
  }

  return {
    ok: true,
    outputs,
    promptAsked,
    steps,
  };
}
