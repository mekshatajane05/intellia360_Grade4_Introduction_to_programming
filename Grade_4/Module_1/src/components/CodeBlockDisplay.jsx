/**
 * Kid-friendly Python code snippet viewer with safe token highlighting.
 */
export function CodeBlockDisplay({ code = '', label = 'Python Code' }) {
  const lines = String(code).split('\n');

  const renderLine = (line) => {
    const tokens = line.split(/("[^"]*"|'[^']*'|\b(?:print|input)\b)/g);
    return tokens.map((part, index) => {
      if (!part) return null;
      if (part === 'print' || part === 'input') {
        return (
          <span key={index} className="tok-fn">
            {part}
          </span>
        );
      }
      if (
        (part.startsWith('"') && part.endsWith('"')) ||
        (part.startsWith("'") && part.endsWith("'"))
      ) {
        return (
          <span key={index} className="tok-str">
            {part}
          </span>
        );
      }
      if (part.includes('name')) {
        const sub = part.split(/(\bname\b)/g);
        return sub.map((s, si) =>
          s === 'name' ? (
            <span key={`${index}-${si}`} className="tok-var">
              {s}
            </span>
          ) : (
            s
          )
        );
      }
      return part;
    });
  };

  return (
    <div aria-label={label}>
      <pre className="code-box">
        <code>
          {lines.map((line, idx) => (
            <span key={idx} className="code-line">
              {renderLine(line)}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
