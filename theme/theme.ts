import { createTheme } from "@mui/material/styles";

/* Central MUI theme mirroring theme/tokens.css for Tolulopebuilds Design System v1.0. */
export const appTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#6554D9",
      dark: "#5140C4",
      light: "#BD7BFF",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#39364F",
      light: "#6B687C",
      dark: "#17152B",
      contrastText: "#FFFFFF",
    },
    background: {
      default: "#FFFFFF",
      paper: "#FFFFFF",
    },
    text: {
      primary: "#17152B",
      secondary: "#39364F",
      disabled: "#6B687C",
    },
    divider: "#E8E5F0",
    success: {
      main: "#067647",
      light: "#16A36A",
      contrastText: "#FFFFFF",
    },
    warning: {
      main: "#B54708",
      light: "#F59E0B",
      contrastText: "#FFFFFF",
    },
    error: {
      main: "#B42318",
      light: "#EF4444",
      contrastText: "#FFFFFF",
    },
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: "var(--font-inter), 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    h1: {
      fontSize: "clamp(2rem, 4.2vw, 3rem)",
      fontWeight: 700,
      lineHeight: 1.1,
      letterSpacing: "-0.025em",
      color: "#17152B",
    },
    h2: {
      fontSize: "clamp(1.75rem, 3.2vw, 2.25rem)",
      fontWeight: 600,
      lineHeight: 1.18,
      letterSpacing: "-0.02em",
      color: "#17152B",
    },
    h3: {
      fontSize: "clamp(1.25rem, 2vw, 1.5rem)",
      fontWeight: 600,
      lineHeight: 1.28,
      letterSpacing: "-0.015em",
      color: "#17152B",
    },
    h4: {
      fontSize: "1.25rem",
      fontWeight: 600,
      lineHeight: 1.35,
      color: "#17152B",
    },
    body1: {
      fontSize: "1rem",
      fontWeight: 400,
      lineHeight: 1.6,
      color: "#39364F",
    },
    body2: {
      fontSize: "0.875rem",
      fontWeight: 400,
      lineHeight: 1.5,
      color: "#6B687C",
    },
    caption: {
      fontSize: "0.75rem",
      fontWeight: 400,
      lineHeight: 1.4,
      color: "#6B687C",
    },
    button: {
      fontWeight: 600,
      textTransform: "none",
      letterSpacing: "-0.01em",
    },
  },
  components: {
    MuiButtonBase: {
      defaultProps: {
        disableRipple: false,
      },
      styleOverrides: {
        root: {
          "&:focus-visible": {
            outline: "none",
            boxShadow: "0 0 0 3px rgba(101, 84, 217, 0.28)",
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: 44,
          borderRadius: 8,
          paddingInline: 20,
          boxShadow: "none",
          "&:hover": {
            boxShadow: "none",
          },
        },
      },
      variants: [
        {
          props: { variant: "contained", color: "primary" },
          style: {
            backgroundColor: "#6554D9",
            "&:hover": {
              backgroundColor: "#5140C4",
            },
          },
        },
        {
          props: { variant: "outlined", color: "primary" },
          style: {
            borderColor: "#6554D9",
            borderWidth: 1.5,
            "&:hover": {
              borderWidth: 1.5,
              backgroundColor: "#F0EDFF",
            },
          },
        },
      ],
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          minHeight: 44,
          borderRadius: 8,
          backgroundColor: "#FFFFFF",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#E8E5F0",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#6554D9",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#6554D9",
            borderWidth: 1.5,
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: {
          borderRadius: 12,
        },
      },
    },
  },
});
