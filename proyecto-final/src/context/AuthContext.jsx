import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { supabase, isConnected } from "../lib/supabase.js";

export const AuthContext = createContext(null);

/**
 * Sesión real con Supabase Auth (correo + contraseña).
 * Además del usuario se carga su fila de `profiles`, que trae el rol:
 * con eso las rutas deciden qué menú y qué páginas mostrar.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(isConnected);

  const loadProfile = useCallback(async (user) => {
    if (!user) return setProfile(null);
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    setProfile(data ?? null);
  }, []);

  useEffect(() => {
    if (!isConnected) return;
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      await loadProfile(data.session?.user);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      // Se difiere para no llamar a Supabase dentro del callback (recomendación de la librería)
      setTimeout(() => loadProfile(s?.user), 0);
    });
    return () => sub.subscription.unsubscribe();
  }, [loadProfile]);

  const signIn = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(translate(error.message));
  }, []);

  const signUp = useCallback(async ({ email, password, nombre, negocio, telefono }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nombre, negocio, telefono } },
    });
    if (error) throw new Error(translate(error.message));
    return { needsConfirmation: !data.session };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const updateProfile = useCallback(
    async (fields) => {
      const { error } = await supabase.from("profiles").update(fields).eq("id", session.user.id);
      if (error) throw error;
      await loadProfile(session.user);
    },
    [session, loadProfile]
  );

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      isAdmin: profile?.rol === "admin",
      loading,
      signIn,
      signUp,
      signOut,
      updateProfile,
    }),
    [session, profile, loading, signIn, signUp, signOut, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function translate(message) {
  if (/invalid login/i.test(message)) return "Correo o contraseña incorrectos";
  if (/already registered/i.test(message)) return "Ese correo ya tiene cuenta";
  if (/at least 6/i.test(message)) return "La contraseña necesita mínimo 6 caracteres";
  if (/email not confirmed/i.test(message)) return "Confirma tu correo antes de entrar";
  return message;
}
