"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import type { UserProfile } from "@/lib/dashboard";

export type AppUser = {
  id: string;
  uid: string;
  email: string | null;
  emailVerified: boolean;
};

interface AuthContextType {
  user: AppUser | null;
  profile: UserProfile | null;
  loading: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  logout: async () => {},
});

function setSessionCookie(isLoggedIn: boolean) {
  if (isLoggedIn) {
    document.cookie = "sbpens_session=1; path=/; max-age=2592000; samesite=lax";
    return;
  }
  document.cookie = "sbpens_session=; path=/; max-age=0; samesite=lax";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        const appUser: AppUser = {
          id: session.user.id,
          uid: session.user.id,
          email: session.user.email ?? null,
          emailVerified: !!session.user.email_confirmed_at,
        };
        setUser(appUser);
        setSessionCookie(true);
        await loadProfile(session.user.id);
      } else {
        setUser(null);
        setProfile(null);
        setSessionCookie(false);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const appUser: AppUser = {
          id: session.user.id,
          uid: session.user.id,
          email: session.user.email ?? null,
          emailVerified: !!session.user.email_confirmed_at,
        };
        setUser(appUser);
        setSessionCookie(true);
        await loadProfile(session.user.id);
      } else {
        setUser(null);
        setProfile(null);
        setSessionCookie(false);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function loadProfile(userId: string) {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (data) {
      setProfile({
        uid: userId,
        name: data.name,
        email: data.email,
        nrp: data.nrp,
        role: data.role,
        division: data.division,
        photoURL: data.photoURL,
        createdAt: data.createdAt,
      });
    } else {
      setProfile(null);
    }
  }

  const logout = async () => {
    await supabase.auth.signOut();
    setSessionCookie(false);
  };

  return <AuthContext.Provider value={{ user, profile, loading, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
