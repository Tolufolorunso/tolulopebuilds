"use client";

import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import { AlertCircle } from "lucide-react";
import styles from "./FormControls.module.css";

export interface CheckboxFieldProps {
  id: string;
  name?: string;
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  helperText?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
}

export function CheckboxField({
  id,
  name,
  label,
  checked,
  defaultChecked,
  helperText,
  error,
  required = false,
  disabled = false,
  onChange,
}: CheckboxFieldProps) {
  const feedbackId = error ? `${id}-error` : helperText ? `${id}-helper` : undefined;

  return (
    <div className={styles.field}>
      <div className={styles.controlRow}>
        <FormControlLabel
          control={
            <Checkbox
              id={id}
              name={name ?? id}
              checked={checked}
              defaultChecked={defaultChecked}
              required={required}
              disabled={disabled}
              onChange={onChange}
              slotProps={{
                input: {
                  "aria-describedby": feedbackId,
                  "aria-invalid": error ? true : undefined,
                },
              }}
              sx={{
                padding: "10px",
                color: "var(--color-muted)",
                "&.Mui-checked": {
                  color: "var(--color-primary)",
                },
              }}
            />
          }
          label={label}
          sx={{
            marginLeft: "-10px",
            "& .MuiFormControlLabel-label": {
              fontSize: "0.9375rem",
              color: "var(--color-ink)",
            },
          }}
        />
      </div>
      {error ? (
        <p id={feedbackId} className={styles.error} role="alert">
          <AlertCircle size={14} strokeWidth={2} aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p id={feedbackId} className={styles.helper}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
