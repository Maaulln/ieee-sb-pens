"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import type { UserProfile } from "@/lib/dashboard";

interface AuthContextType {
  user: User | null;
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

const isDevBypassEmailVerification =
  process.env.NEXT_PUBLIC_DEV_BYPASS_EMAIL_VERIFICATION === "true";

function setSessionCookie(isLoggedIn: boolean) {
  if (isLoggedIn) {
    document.cookie = "sbpens_session=1; path=/; max-age=2592000; samesite=lax";
    return;
  }

  document.cookie = "sbpens_session=; path=/; max-age=0; samesite=lax";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      const isAllowedSession = Boolean(
        firebaseUser && (firebaseUser.emailVerified || isDevBypassEmailVerification),
      );
      setSessionCookie(isAllowedSession);

      if (firebaseUser) {
        const snap = await getDoc(doc(db, "users", firebaseUser.uid));
        if (snap.exists()) {
          setProfile({
            uid: firebaseUser.uid,
            emailVerified: firebaseUser.emailVerified,
            ...(snap.data() as Omit<UserProfile, "uid">),
          });
        } else {
          setProfile(null);
        }

        if (!firebaseUser.emailVerified && !isDevBypassEmailVerification) {
          await signOut(auth);
          setSessionCookie(false);
          setProfile(null);
        }
      } else {
        setProfile(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const logout = async () => {
    await signOut(auth);
    setSessionCookie(false);
  };

  return <AuthContext.Provider value={{ user, profile, loading, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
