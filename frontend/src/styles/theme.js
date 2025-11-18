// src/styles/theme.js
import { createTheme } from '@mui/material/styles';

export const getTheme = (mode) =>
  createTheme({
    palette: {
      mode,
      ...(mode === 'light'
        ? {
            background: {
              default: '#f8f9fa',
              paper: '#ffffff',
            },
            text: {
              primary: '#1a1a1a',
              secondary: '#555',
            },
          }
        : {
            background: {
              default: '#0e1116',
              paper: '#1b1f27',
            },
            text: {
              primary: '#f5f5f5',
              secondary: '#aaa',
            },
          }),
      primary: {
        main: '#1976d2',
      },
      secondary: {
        main: '#f57c00',
      },
    },
    shape: {
      borderRadius: 12,
    },
  });
