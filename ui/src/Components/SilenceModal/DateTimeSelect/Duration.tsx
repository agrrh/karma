import { FC, useEffect, useRef, useState } from "react";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleUp } from "@fortawesome/free-solid-svg-icons/faAngleUp";
import { faAngleDown } from "@fortawesome/free-solid-svg-icons/faAngleDown";

// guard against Date overflow: anything above this is reverted like invalid input
const MAX_INPUT_VALUE = 999999;

const Duration: FC<{
  value: number;
  label: string;
  onInc: () => void;
  onDec: () => void;
  onSet: (value: number) => void;
}> = ({ value, label, onInc, onDec, onSet }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const focusedRef = useRef(false);
  const [inputValue, setInputValue] = useState(() => String(value));

  useEffect(() => {
    const cancelWheel = (event: Event) => event.preventDefault();

    const elem = rootRef.current as HTMLDivElement;

    elem.addEventListener("wheel", cancelWheel, { passive: false });

    return () => {
      elem.removeEventListener("wheel", cancelWheel);
    };
  }, []);

  // sync the input with value changes made from outside (buttons, wheel)
  // while the user is not editing it. No dependency array on purpose: the
  // store may clamp a committed value back to the pre-edit value (e.g.
  // verifyStarEnd), leaving the value prop unchanged while the input still
  // shows the rejected text — resyncing on every render covers that case
  // too (React bails out when the string is unchanged, so no render loop).
  useEffect(() => {
    if (!focusedRef.current) {
      setInputValue(String(value));
    }
  });

  const onWheel = (deltaY: number) => {
    if (deltaY < 0) {
      onInc();
    } else {
      onDec();
    }
  };

  const commit = () => {
    const trimmed = inputValue.trim();
    const parsed = trimmed === "" ? Number.NaN : Number(trimmed);
    // revert empty or invalid input to the current value
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > MAX_INPUT_VALUE) {
      setInputValue(String(value));
      return;
    }
    if (parsed !== value) {
      onSet(parsed);
    }
    setInputValue(String(parsed));
  };

  return (
    <div
      ref={rootRef}
      onWheel={(event) => onWheel(event.deltaY)}
      className="components-duration"
    >
      <table className="w-100">
        <tbody>
          <tr>
            <td className="w-50 text-center with-click px-2">
              <span onClick={onInc}>
                <FontAwesomeIcon
                  icon={faAngleUp}
                  size="2x"
                  className="text-muted cursor-pointer"
                />
              </span>
            </td>
            <td className="w-50" />
          </tr>
          <tr>
            <td className="w-50 text-center">
              <input
                type="number"
                className="components-duration-input"
                min={0}
                step={1}
                aria-label={label}
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                onFocus={() => {
                  focusedRef.current = true;
                }}
                onBlur={() => {
                  focusedRef.current = false;
                  commit();
                }}
                onKeyDown={(event) => {
                  // blur so the single blur path commits exactly once:
                  // committing here directly would let a subsequent blur
                  // re-commit the stale input against the normalized value
                  if (event.key === "Enter") event.currentTarget.blur();
                }}
              />
            </td>
            <td className="w-50">
              <span className="text-muted ms-2">{label}</span>
            </td>
          </tr>
          <tr>
            <td className="w-50 text-center with-click px-2">
              <span onClick={onDec}>
                <FontAwesomeIcon
                  icon={faAngleDown}
                  size="2x"
                  className="text-muted cursor-pointer"
                />
              </span>
            </td>
            <td className="w-50" />
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export { Duration };
