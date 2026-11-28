import {
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  useState,
} from "react";
import { type NumberControl, nextChoice, snapControl } from "./control-value.ts";
import { commitOnEnter } from "./use-shortcuts.ts";

const useNumberField = (
  control: NumberControl & {
    resetValue: number;
  },
) => {
  const [draft, setDraft] = useState<string | null>(null);
  const apply = (raw: number) => {
    const next = snapControl(raw, control);
    if (next !== control.value) {
      control.change(next);
    }
    return next;
  };
  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value, valueAsNumber } = event.currentTarget;
    setDraft(value);
    // Leave partial input editable. Only valid, in-range numbers reach the running audio.
    if (valueAsNumber >= control.min && valueAsNumber <= control.max) {
      apply(valueAsNumber);
    }
  };
  const onBlur = (event: FocusEvent<HTMLInputElement>) => {
    event.currentTarget.value = String(apply(event.currentTarget.valueAsNumber));
    setDraft(null);
  };
  const onDoubleClick = (event: MouseEvent<HTMLInputElement>) => {
    event.preventDefault();
    event.currentTarget.value = String(apply(control.resetValue));
    setDraft(null);
    event.currentTarget.select();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (control.choices && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      const next = nextChoice(control.choices, control.value, event.key === "ArrowUp" ? 1 : -1);
      event.currentTarget.value = String(apply(next));
      setDraft(null);
    } else {
      commitOnEnter(event);
    }
  };
  return {
    max: control.max,
    min: control.min,
    onBlur,
    onChange,
    onDoubleClick,
    onKeyDown,
    step: control.step,
    value: draft ?? control.value,
  };
};

export { useNumberField };
