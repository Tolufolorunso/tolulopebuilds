"use client";

import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import styles from "./FormControls.module.css";

export interface SwitchFieldProps {
  id: string;
  name?: string;
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  helperText?: string;
  disabled?: boolean;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
}

export function SwitchField({
  id,
  name,
  label,
  checked,
  defaultChecked,
  helperText,
  disabled = false,
  onChange,
}: SwitchFieldProps) {
  const helperId = helperText ? `${id}-helper` : undefined;

  return (
    <div className={styles.field}>
      <div className={styles.controlRow}>
        <FormControlLabel
          control={
            <Switch
              id={id}
              name={name ?? id}
              checked={checked}
              defaultChecked={defaultChecked}
              disabled={disabled}
              onChange={onChange}
              slotProps={{
                input: { "aria-describedby": helperId },
              }}
              sx={{
                "& .MuiSwitch-switchBase.Mui-checked": {
                  color: "var(--color-paper)",
                },
                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                  backgroundColor: "var(--color-primary)",
                  opacity: 1,
                },
                "& .MuiSwitch-track": {
                  backgroundColor: "var(--color-muted)",
                  opacity: 0.35,
                },
              }}
            />
          }
          label={label}
          sx={{
            marginLeft: 0,
            gap: "8px",
            "& .MuiFormControlLabel-label": {
              fontSize: "0.9375rem",
              color: "var(--color-ink)",
            },
          }}
        />
      </div>
      {helperText ? (
        <p id={helperId} className={styles.helper}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
