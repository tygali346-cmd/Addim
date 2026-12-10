import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User, signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from '../lib/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  profile: any | null;
  signOut: () => Promise<void>;
  refreshProfile: (currentUser?: User | null) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profileState, setProfileState] = useState<{ uid: string; data: any } | null>(null);
  const [loading, setLoading] = useState(true);
  const latestRead = React.useRef(0);
  const profile = profileState?.uid === user?.uid ? profileState?.data ?? null : null;

  const refreshProfile = React.useCallback(async (currentUser = auth.currentUser) => {
    const request = ++latestRead.current;
    if (!currentUser) {
      setProfileState(null);
      return;
    }
    try {
      const { db, doc, getDoc } = await import('../lib/firestore');
      if (latestRead.current !== request || auth.currentUser?.uid !== currentUser.uid) return;
      const snap = await getDoc(doc(db, 'users', currentUser.uid));
      if (latestRead.current === request && auth.currentUser?.uid === currentUser.uid) {
        const { displayName, bio, location, xp, badges, verifiedCount, completedMissions, isVolunteer } = snap.data() ?? {};
        setProfileState({
          uid: currentUser.uid,
          data: snap.exists() ? { displayName, bio, location, xp, badges, verifiedCount, completedMissions, isVolunteer } : null,
        });
      }
    } catch {
      // Avoid placing profile contents or provider error context in client logs.
      if (latestRead.current === request && auth.currentUser?.uid === currentUser.uid) {
        setProfileState(null);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      await refreshProfile(currentUser);
      if (active && auth.currentUser?.uid === currentUser?.uid) setLoading(false);
    });
    return () => {
      active = false;
      latestRead.current++;
      unsubscribe();
    };
  }, [refreshProfile]);

  return (
    <AuthContext.Provider value={{ user, loading, profile, signOut: () => firebaseSignOut(auth), refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
