function parseBooleanEnv(value, defaultValue = false) {
  if (value === "true") return true;
  if (value === "false") return false;
  return defaultValue;
}

export const useMicrosoftAuth = parseBooleanEnv(
  import.meta.env.VITE_AUTH_USE_MICROSOFT,
  true
);
