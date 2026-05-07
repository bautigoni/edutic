const rows = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ñ"],
  ["z", "x", "c", "v", "b", "n", "m"],
];

interface VisualKeyboardProps {
  activeKey?: string;
  errorKey?: string;
}

export function VisualKeyboard({ activeKey, errorKey }: VisualKeyboardProps) {
  return (
    <div className="keyboard" aria-label="Teclado visual de apoyo">
      {rows.map((row) => (
        <div className="keyboard-row" key={row.join("")}>
          {row.map((key) => {
            const isActive = key === activeKey?.toLowerCase();
            const isError = key === errorKey?.toLowerCase();
            return (
              <span
                className={`key ${isActive ? "key-active" : ""} ${isError ? "key-error" : ""}`}
                key={key}
              >
                {key}
              </span>
            );
          })}
        </div>
      ))}
      <div className="keyboard-row">
        <span className={`key key-wide ${activeKey === " " ? "key-active" : ""}`}>espacio</span>
        <span className={`key key-back ${activeKey === "Backspace" ? "key-active" : ""}`}>backspace</span>
      </div>
    </div>
  );
}
