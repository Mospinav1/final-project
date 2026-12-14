// Stand-in for supabase-js used only in e2e tests. Session and role come from window.__fake.
export function createClient() {
  const f = window.__fake ?? {};
  const listeners = [];
  const session = f.signedIn ? { access_token: "test", user: { id: "11111111-1111-1111-1111-111111111111", email: "pilot@example.com" } } : null;
  return {
    auth: {
      getSession: async () => ({ data: { session } }),
      onAuthStateChange: (cb) => listeners.push(cb),
      signOut: async () => {},
      signInWithPassword: async () => ({ error: { message: "bad" } }),
      signUp: async () => ({ data: {}, error: null }),
      signInWithOAuth: async () => {},
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { role: f.role ?? "user" } }) }) }) }),
    storage: { from: () => ({ upload: async () => ({ error: null }) }) },
  };
}
