"use client";

import TextField, { type TextFieldProps } from "@mui/material/TextField";
import { AlertCircle } from "lucide-react";
import styles from "./FormControls.module.css";

export interface FormFieldProps {
  id: string;
  name?: string;
  label: string;
  type?: TextFieldProps["type"];
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  autoComplete?: string;
  maxLength?: number;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
}

export function FormField({
  id,
  name,
  label,
  type = "text",
  value,
  defaultValue,
  placeholder,
  helperText,
  error,
  required = false,
  disabled = false,
  autoComplete,
  maxLength,
  onChange,
  onBlur,
}: FormFieldProps) {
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
        type={type}
        value={value}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        error={Boolean(error)}
        autoComplete={autoComplete}
        fullWidth
        size="small"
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
            minHeight: 44,
            borderRadius: "var(--radius-sm)",
            backgroundColor: "var(--color-paper)",
            fontSize: "0.9375rem",
            color: "var(--color-ink)",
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
