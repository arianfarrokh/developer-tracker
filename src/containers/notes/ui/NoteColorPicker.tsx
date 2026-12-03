"use client";

import { translate as t } from "@/i18n";
import { useRef, useState } from "react";
import { HexColorInput, HexColorPicker } from "react-colorful";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import styles from "./NoteColorPicker.module.css";

type NoteColorPickerProps = {
  label: string;
  color?: string | null;
  defaultColor: string;
  resetLabel?: string;
  disabled: boolean;
  onOpen: () => void;
  onChange: (color: string | null) => void;
};

export function NoteColorPicker({
  label,
  color,
  defaultColor,
  resetLabel = t("reset"),
  disabled,
  onOpen,
  onChange,
}: NoteColorPickerProps) {
  const [open, setOpen] = useState(false);
  const [draftColor, setDraftColor] = useState(defaultColor);
  const returnToEditor = useRef(false);

  function applyColor(nextColor: string | null) {
    returnToEditor.current = true;
    setOpen(false);
    onChange(nextColor);
  }

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          returnToEditor.current = false;
          onOpen();
          setDraftColor(color && /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(color) ? color : defaultColor);
        }
        setOpen(nextOpen);
      }}
    >
      <PopoverTrigger
        disabled={disabled}
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onMouseDown={(event) => event.preventDefault()}
          />
        }
      >
        <span
          aria-hidden="true"
          className="size-3.5 rounded-sm border border-ring"
          style={{ backgroundColor: color ?? defaultColor }}
        />
        {label}
      </PopoverTrigger>
      <PopoverContent
        sideOffset={8}
        className="max-h-(--available-height) max-w-(--available-width) overflow-y-auto p-3"
        finalFocus={() => (returnToEditor.current ? false : undefined)}
      >
        <PopoverTitle>{label}</PopoverTitle>
        <div dir="ltr">
          <HexColorPicker
            color={draftColor}
            onChange={setDraftColor}
            className={styles.picker}
          />
        </div>
        <HexColorInput
          dir="ltr"
          aria-label={t("hexCode")}
          color={draftColor}
          onChange={setDraftColor}
          prefixed
          className="h-8 w-full rounded-md border border-input bg-background px-2 font-mono text-sm focus-visible:outline-ring"
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              applyColor(draftColor);
            }
          }}
        />
        <div className="flex items-center justify-between gap-2">
          <Button type="button" size="sm" onClick={() => applyColor(draftColor)}>{t("done2")}</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => applyColor(null)}>
            {resetLabel}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
