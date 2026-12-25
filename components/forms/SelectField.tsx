"use client";

import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import { AlertCircle } from "lucide-react";
import styles from "./FormControls.module.css";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectFieldProps {
  id: string;
  name?: string;
  label: string;
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
}

export function SelectField({
  id,
  name,
  label,
  options,
  value,
  defaultValue = "",
  placeholder = "Select an option",
  helperText,
  error,
  required = false,
  disabled = false,
  onChange,
  onBlur,
}: SelectFieldProps) {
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
        select
        value={value}
        defaultValue={value === undefined ? defaultValue : undefined}
        required={required}
        disabled={disabled}
        error={Boolean(error)}
        fullWidth
        size="small"
        onChange={onChange}
        onBlur={onBlur}
        slotProps={{
          select: {
            displayEmpty: true,
            MenuProps: {
              disableScrollLock: true,
              slotProps: {
                paper: {
                  sx: {
                    maxWidth: "calc(100vw - 32px)",
                    maxHeight: 320,
                  },
                },
              },
            },
            inputProps: {
              "aria-describedby": feedbackId,
              "aria-invalid": error ? true : undefined,
            },
          },
        }}
        sx={{
          "& .MuiOutlinedInput-root": {
            minHeight: 46,
            borderRadius: "var(--radius-sm)",
            backgroundColor: "var(--color-paper)",
            fontSize: "1rem",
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
      >
        <MenuItem value="" disabled={required}>
          <span style={{ color: "var(--color-muted)" }}>{placeholder}</span>
        </MenuItem>
        {options.map((option) => (
          <MenuItem
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            sx={{ whiteSpace: "normal", lineHeight: 1.4, minHeight: 44 }}
          >
            {option.label}
          </MenuItem>
        ))}
      </TextField>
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
