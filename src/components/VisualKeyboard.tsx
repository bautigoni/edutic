import type { KeyboardMode } from "../types";

const rows = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ñ"],
  ["z", "x", "c", "v", "b", "n", "m"],
];

// Each row gets a row-color band; keys cycle through accent shades for the playful look
const ROW_TONES = ["row-pink", "row-mint", "row-violet"];

interface VisualKeyboardProps {
  mode?: KeyboardMode; // assisted: highlight target key; independent: only show feedback
  targetKey?: string; // letter or " " or "Backspace"
  lastPressed?: string;
  lastWasCorrect?: boolean;
}

function isSpace(k?: string) { return k === " " || k?.toLowerCase() === "espacio" || k === "Space"; }
function isBackspace(k?: string) { return k === "Backspace" || k?.toLowerCase() === "backspace"; }

export function VisualKeyboard({ mode = "assisted", targetKey, lastPressed, lastWasCorrect }: VisualKeyboardProps) {
  const tgt = targetKey?.toLowerCase();
  const pressed = lastPressed?.toLowerCase();
  const targetSpace = isSpace(targetKey);
  const targetBack = isBackspace(targetKey);
  const pressedSpace = isSpace(lastPressed);
  const pressedBack = isBackspace(lastPressed);

  return (
    <div
      className={`keyboard keyboard-mode-${mode}`}
      aria-label={mode === "assisted" ? "Teclado visual con guía" : "Teclado visual"}
    >
      {rows.map((row, idx) => (
        <div className={`keyboard-row ${ROW_TONES[idx]}`} key={row.join("")}>
          {row.map((key) => {
            const isTarget = mode === "assisted" && tgt === key;
            const isPressed = pressed === key;
            const showCorrect = isPressed && lastWasCorrect;
            const showWrong = isPressed && lastWasCorrect === false;
            return (
              <span
                key={key}
                className={[
                  "key",
                  isTarget ? "key-target" : "",
                  showCorrect ? "key-correct" : "",
                  showWrong ? "key-wrong" : "",
                ].filter(Boolean).join(" ")}
                aria-label={isTarget ? `Tecla a presionar: ${key.toUpperCase()}` : undefined}
              >
                {key.toUpperCase()}
              </span>
            );
          })}
        </div>
      ))}
      <div className="keyboard-row keyboard-row-special">
        <span
          className={[
            "key key-wide",
            mode === "assisted" && targetSpace ? "key-target" : "",
            pressedSpace && lastWasCorrect ? "key-correct" : "",
            pressedSpace && lastWasCorrect === false ? "key-wrong" : "",
          ].filter(Boolean).join(" ")}
        >
          ESPACIO
        </span>
        <span
          className={[
            "key key-back",
            mode === "assisted" && targetBack ? "key-target" : "",
            pressedBack && lastWasCorrect ? "key-correct" : "",
            pressedBack && lastWasCorrect === false ? "key-wrong" : "",
          ].filter(Boolean).join(" ")}
        >
          BACKSPACE
        </span>
      </div>
    </div>
  );
}
