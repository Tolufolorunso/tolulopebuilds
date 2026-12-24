"use client";

import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";
import FormControlLabel from "@mui/material/FormControlLabel";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import { AlertCircle } from "lucide-react";
import styles from "./FormControls.module.css";

export interface RadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface RadioGroupFieldProps {
  id: string;
  name?: string;
  label: string;
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  row?: boolean;
  helperText?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>, value: string) => void;
}

export function RadioGroupField({
  id,
  name,
  label,
  options,
  value,
  defaultValue,
  row = false,
  helperText,
  error,
  required = false,
  disabled = false,
  onChange,
}: RadioGroupFieldProps) {
  const feedbackId = error ? `${id}-error` : helperText ? `${id}-helper` : undefined;

  return (
    <FormControl
      component="fieldset"
      error={Boolean(error)}
      disabled={disabled}
      required={required}
      className={styles.field}
    >
      <FormLabel
        component="legend"
        sx={{
          fontSize: "0.875rem",
          fontWeight: 500,
          lineHeight: 1.4,
          color: "var(--color-ink)",
          marginBottom: "4px",
          "&.Mui-focused": {
            color: "var(--color-ink)",
          },
          "&.Mui-error": {
            color: "var(--color-ink)",
          },
        }}
      >
        {label}
      </FormLabel>
      <RadioGroup
        name={name ?? id}
        value={value}
        defaultValue={defaultValue}
        row={row}
        onChange={onChange}
        aria-describedby={feedbackId}
      >
        {options.map((option) => (
          <FormControlLabel
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            control={
              <Radio
                sx={{
                  padding: "10px",
                  color: "var(--color-muted)",
                  "&.Mui-checked": {
                    color: "var(--color-primary)",
                  },
                }}
              />
            }
            label={option.label}
            sx={{
              marginLeft: "-10px",
              "& .MuiFormControlLabel-label": {
                fontSize: "0.9375rem",
                color: "var(--color-ink)",
              },
            }}
          />
        ))}
      </RadioGroup>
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
    </FormControl>
  );
}
