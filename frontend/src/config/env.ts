const required = (key: string, fallback = "") => {
  const value = import.meta.env[key] as string | undefined;
  return value ?? fallback;
};

export const env = {
  supabaseUrl: required("VITE_SUPABASE_URL"),
  supabaseAnonKey: required("VITE_SUPABASE_PUBLISHABLE_KEY"),
  apiBaseUrl: required("VITE_API_BASE_URL", "/api"),
  useMocks: String(import.meta.env.VITE_USE_MOCKS ?? "false") === "true",
};
