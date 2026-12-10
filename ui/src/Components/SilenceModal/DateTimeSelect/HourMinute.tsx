import { FC, useEffect, useRef, useState, MouseEvent, WheelEvent } from "react";

import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleUp } from "@fortawesome/free-solid-svg-icons/faAngleUp";
import { faAngleDown } from "@fortawesome/free-solid-svg-icons/faAngleDown";

const IconTd: FC<{
  icon: IconDefinition;
  onClick: (event: MouseEvent) => void;
  onWheel: (event: WheelEvent) => void;
  className: string;
}> = ({ icon, onClick, onWheel, className }) => (
  <td className={className} onWheel={onWheel}>
    <span onClick={onClick}>
      <FontAwesomeIcon
        icon={icon}
        size="2x"
        className="text-muted cursor-pointer"
      />
    </span>
  </td>
);

// clock display is zero-padded ("00".."23", "00".."59")
const pad = (value: number): string => String(value).padStart(2, "0");

const TimeInput: FC<{
  value: number;
  max: number;
  label: string;
  onSet: (value: number) => void;
}> = ({ value, max, label, onSet }) => {
  const focusedRef = useRef(false);
  const [inputValue, setInputValue] = useState(() => pad(value));

  // sync the input with value changes made from outside (buttons, wheel)
  // while the user is not editing it. No dependency array on purpose: the
  // store may clamp a committed value back to the pre-edit value (e.g.
  // verifyStarEnd), leaving the value prop unchanged while the input still
  // shows the rejected text — resyncing on every render covers that case
  // too (React bails out when the string is unchanged, so no render loop).
  useEffect(() => {
    if (!focusedRef.current) {
      setInputValue(pad(value));
    }
  });

  const commit = () => {
    const trimmed = inputValue.trim();
    const parsed = trimmed === "" ? Number.NaN : Number(trimmed);
    // revert empty, invalid or out-of-range input to the current value
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > max) {
      setInputValue(pad(value));
      return;
    }
    if (parsed !== value) {
      onSet(parsed);
    }
    setInputValue(pad(parsed));
  };

  return (
    <input
      type="number"
      className="components-hour-minute-input"
      min={0}
      max={max}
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
        // re-commit the stale input against the updated value
        if (event.key === "Enter") event.currentTarget.blur();
      }}
    />
  );
};

const HourMinute: FC<{
  dateValue: Date;
  onHourInc: () => void;
  onHourDec: () => void;
  onMinuteInc: () => void;
  onMinuteDec: () => void;
  onHourSet: (hour: number) => void;
  onMinuteSet: (minute: number) => void;
}> = ({
  dateValue,
  onHourInc,
  onHourDec,
  onMinuteInc,
  onMinuteDec,
  onHourSet,
  onMinuteSet,
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const cancelWheel = (event: Event) => event.preventDefault();

    const elem = rootRef.current as HTMLDivElement;

    elem.addEventListener("wheel", cancelWheel, { passive: false });

    return () => {
      elem.removeEventListener("wheel", cancelWheel);
    };
  }, []);

  const onHourWheel = (event: WheelEvent) => {
    if (event.deltaY < 0) {
      onHourInc();
    } else {
      onHourDec();
    }
  };

  const onMinuteWheel = (event: WheelEvent) => {
    if (event.deltaY < 0) {
      onMinuteInc();
    } else {
      onMinuteDec();
    }
  };

  const hour = dateValue.getHours();
  const minute = dateValue.getMinutes();

  return (
    <div
      ref={rootRef}
      className="d-flex justify-content-center align-items-center components-hour-minute"
    >
      <table className="text-center border-0">
        <tbody>
          <tr>
            <IconTd
              icon={faAngleUp}
              onClick={onHourInc}
              onWheel={onHourWheel}
              className="components-hour-up with-click"
            />
            <td />
            <IconTd
              icon={faAngleUp}
              onClick={onMinuteInc}
              onWheel={onMinuteWheel}
              className="components-minute-up with-click"
            />
          </tr>
          <tr>
            <td className="components-hour" onWheel={onHourWheel}>
              <TimeInput value={hour} max={23} label="hour" onSet={onHourSet} />
            </td>
            <td>
              <h2 className="mx-2">:</h2>
            </td>
            <td className="components-minute" onWheel={onMinuteWheel}>
              <TimeInput
                value={minute}
                max={59}
                label="minute"
                onSet={onMinuteSet}
              />
            </td>
          </tr>
          <tr>
            <IconTd
              icon={faAngleDown}
              onClick={onHourDec}
              onWheel={onHourWheel}
              className="components-hour-down with-click"
            />
            <td />
            <IconTd
              icon={faAngleDown}
              onClick={onMinuteDec}
              onWheel={onMinuteWheel}
              className="components-minute-down with-click"
            />
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export { HourMinute };
