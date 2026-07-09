import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, onAuthStateChanged, getRedirectResult } from 'firebase/auth';
import { 
  auth, 
  loginWithGoogle, 
  loginAnonymously, 
  logoutUser, 
  syncCloudToLocal, 
  syncLocalToCloud 
} from '../lib/firebase';

interface FirebaseContextType {
  user: User | null;
  loading: boolean;
  syncing: boolean;
  syncError: string | null;
  signIn: () => Promise<void>;
  signInDemo: () => Promise<void>;
  signOut: () => Promise<void>;
  triggerCloudSave: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    // Handle redirect sign-in results safely (if any)
    getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          console.log("Logged in via redirect successfully", result.user);
        }
      })
      .catch((error) => {
        console.error("Redirect login resolution error:", error);
      });

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setLoading(false);

      if (currentUser) {
        setSyncing(true);
        setSyncError(null);
        try {
          // 1. Pull cloud data first
          const updatedAny = await syncCloudToLocal(currentUser.uid);
          
          if (!updatedAny) {
            // 2. If cloud is empty but local has data, upload local data
            await syncLocalToCloud(currentUser.uid);
          }
          
          // Trigger a global custom event to notify all tabs/pages to reload local storage
          window.dispatchEvent(new CustomEvent('local-storage-sync'));
        } catch (err: any) {
          console.error("Error during initial sync:", err);
          setSyncError(err.message || 'Synchronization failed');
        } finally {
          setSyncing(false);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const signIn = async () => {
    setLoading(true);
    setSyncError(null);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      if (err.message !== "Redirecting...") {
        console.error("Login failed:", err);
        setSyncError(err.message || 'Login failed. Please check popup permissions.');
      }
    } finally {
      setLoading(false);
    }
  };

  const signInDemo = async () => {
    setLoading(true);
    setSyncError(null);
    try {
      await loginAnonymously();
    } catch (err: any) {
      console.error("Demo login failed:", err);
      setSyncError(err.message || 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await logoutUser();
      // Clear user-specific storage keys on logout to protect privacy
      localStorage.removeItem('planned_trip');
      localStorage.removeItem('budget_total');
      localStorage.removeItem('budget_expenses');
      localStorage.removeItem('map_markers');
      localStorage.removeItem('favorites_list');
      
      window.dispatchEvent(new CustomEvent('local-storage-sync'));
    } catch (err: any) {
      console.error("Sign out failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const triggerCloudSave = async () => {
    if (!user) return;
    setSyncing(true);
    try {
      await syncLocalToCloud(user.uid);
    } catch (err: any) {
      console.error("Failed to save to cloud:", err);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <FirebaseContext.Provider value={{
      user,
      loading,
      syncing,
      syncError,
      signIn,
      signInDemo,
      signOut,
      triggerCloudSave
    }}>
      {children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
};
