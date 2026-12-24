"use client";

import TextField from "@mui/material/TextField";
import { AlertCircle } from "lucide-react";
import styles from "./FormControls.module.css";

export interface TextAreaFieldProps {
  id: string;
  name?: string;
  label: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  helperText?: string;
  error?: string;
  rows?: number;
  required?: boolean;
  disabled?: boolean;
  maxLength?: number;
  onChange?: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onBlur?: (event: React.FocusEvent<HTMLTextAreaElement>) => void;
}

export function TextAreaField({
  id,
  name,
  label,
  value,
  defaultValue,
  placeholder,
  helperText,
  error,
  rows = 5,
  required = false,
  disabled = false,
  maxLength,
  onChange,
  onBlur,
}: TextAreaFieldProps) {
  const feedbackId = error ? `${id}-error` : helperText ? `${id}-helper` : undefined;

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {required ? (
          <span className={styles.required} aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      <TextField
        id={id}
        name={name ?? id}
        multiline
        minRows={rows}
        value={value}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        error={Boolean(error)}
        fullWidth
        onChange={onChange}
        onBlur={onBlur}
        slotProps={{
          htmlInput: {
            "aria-describedby": feedbackId,
            "aria-invalid": error ? true : undefined,
            maxLength,
          },
        }}
        sx={{
          "& .MuiOutlinedInput-root": {
            borderRadius: "var(--radius-sm)",
            backgroundColor: "var(--color-paper)",
            fontSize: "0.9375rem",
            color: "var(--color-ink)",
            padding: "12px 14px",
            "& fieldset": {
              borderColor: error ? "var(--color-danger-accent)" : "var(--color-border)",
            },
            "&:hover fieldset": {
              borderColor: error ? "var(--color-danger)" : "var(--color-primary)",
            },
            "&.Mui-focused fieldset": {
              borderColor: error ? "var(--color-danger)" : "var(--color-primary)",
              borderWidth: "1.5px",
            },
          },
        }}
      />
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
