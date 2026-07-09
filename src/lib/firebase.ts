import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithRedirect,
  getRedirectResult,
  signOut, 
  onAuthStateChanged,
  User,
  signInAnonymously
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  getDocs, 
  query, 
  where,
  writeBatch,
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase with the config loaded directly from root
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Standard OAuth scope requests
googleProvider.addScope('profile');
googleProvider.addScope('email');

/**
 * Perform a clean Google Sign-in.
 * Handles iframe constraints by trying popup first, and falling back safely.
 */
export async function loginWithGoogle(): Promise<User> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    await saveUserProfile(result.user);
    return result.user;
  } catch (error: any) {
    console.warn("Popup sign-in failed or was blocked. Retrying with redirect...", error);
    // Safe fallback: try redirect or anonymous sign-in
    try {
      await signInWithRedirect(auth, googleProvider);
      // The redirect result will be resolved on page reload
      throw new Error("Redirecting...");
    } catch (redirectError) {
      console.error("Redirect sign-in failed:", redirectError);
      throw error;
    }
  }
}

/**
 * Sign in anonymously for a seamless sandbox/demo experience 
 * when third-party iframe cookies are strictly blocked.
 */
export async function loginAnonymously(): Promise<User> {
  const result = await signInAnonymously(auth);
  await saveUserProfile(result.user);
  return result.user;
}

/**
 * Save the user profile to Firestore
 */
async function saveUserProfile(user: User) {
  const userRef = doc(db, 'users', user.uid);
  await setDoc(userRef, {
    uid: user.uid,
    email: user.email || 'anonymous@toji-travel.internal',
    displayName: user.displayName || 'Anonymous Strategist',
    photoURL: user.photoURL || 'https://www.gstatic.com/mobilesdk/250721_mobilesdk/mono_firebase_dark.svg',
    updatedAt: serverTimestamp()
  }, { merge: true });
}

/**
 * Sign out helper
 */
export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

// ==========================================
// SEAMLESS LOCALSTORAGE TO FIRESTORE SYNC
// ==========================================

/**
 * Push local state to Firestore when user logs in or updates data
 */
export async function syncLocalToCloud(userId: string) {
  try {
    const batch = writeBatch(db);

    // 1. Sync Planned Trip
    const plannedTripStr = localStorage.getItem('planned_trip');
    if (plannedTripStr) {
      const tripData = JSON.parse(plannedTripStr);
      const tripRef = doc(db, 'trips', userId); // single current trip for simple sync
      batch.set(tripRef, {
        userId,
        ...tripData,
        updatedAt: new Date()
      }, { merge: true });
    }

    // 2. Sync Expenses
    const expensesStr = localStorage.getItem('budget_expenses');
    if (expensesStr) {
      const expenses = JSON.parse(expensesStr);
      if (Array.isArray(expenses)) {
        // For simplicity and atomic updates, we store all expenses in a single document 
        // to prevent async race conditions or index issues in a sandbox environment.
        const expensesRef = doc(db, 'expenses', userId);
        batch.set(expensesRef, {
          userId,
          expenses,
          updatedAt: new Date()
        }, { merge: true });
      }
    }

    // 3. Sync Favorites
    const favoritesStr = localStorage.getItem('favorites_list');
    if (favoritesStr) {
      const favorites = JSON.parse(favoritesStr);
      const favsRef = doc(db, 'favorites', userId);
      batch.set(favsRef, {
        userId,
        favorites,
        updatedAt: new Date()
      }, { merge: true });
    }

    // 4. Sync Map Markers
    const markersStr = localStorage.getItem('map_markers');
    if (markersStr) {
      const markers = JSON.parse(markersStr);
      const markersRef = doc(db, 'markers', userId);
      batch.set(markersRef, {
        userId,
        markers,
        updatedAt: new Date()
      }, { merge: true });
    }

    await batch.commit();
  } catch (err) {
    console.error("Failed to sync local data to cloud:", err);
  }
}

/**
 * Pull user data from Cloud Firestore and write to LocalStorage
 */
export async function syncCloudToLocal(userId: string): Promise<boolean> {
  try {
    let updatedAny = false;

    // 1. Pull Trip
    const tripSnap = await getDoc(doc(db, 'trips', userId));
    if (tripSnap.exists()) {
      const data = tripSnap.data();
      const { userId: _, updatedAt: __, ...tripRest } = data;
      localStorage.setItem('planned_trip', JSON.stringify(tripRest));
      if (tripRest.budget) {
        localStorage.setItem('budget_total', tripRest.budget.toString());
      }
      updatedAny = true;
    }

    // 2. Pull Expenses
    const expensesSnap = await getDoc(doc(db, 'expenses', userId));
    if (expensesSnap.exists()) {
      const data = expensesSnap.data();
      if (data.expenses) {
        localStorage.setItem('budget_expenses', JSON.stringify(data.expenses));
        updatedAny = true;
      }
    }

    // 3. Pull Favorites
    const favsSnap = await getDoc(doc(db, 'favorites', userId));
    if (favsSnap.exists()) {
      const data = favsSnap.data();
      if (data.favorites) {
        localStorage.setItem('favorites_list', JSON.stringify(data.favorites));
        updatedAny = true;
      }
    }

    // 4. Pull Map Markers
    const markersSnap = await getDoc(doc(db, 'markers', userId));
    if (markersSnap.exists()) {
      const data = markersSnap.data();
      if (data.markers) {
        localStorage.setItem('map_markers', JSON.stringify(data.markers));
        updatedAny = true;
      }
    }

    return updatedAny;
  } catch (err) {
    console.error("Failed to pull cloud data to local:", err);
    return false;
  }
}

/**
 * Save a specific item dynamically to Firestore if authenticated, and fallback to localStorage.
 */
export async function saveEntity(
  key: 'planned_trip' | 'budget_expenses' | 'favorites_list' | 'map_markers', 
  data: any, 
  userId?: string | null
) {
  // Always update local storage first
  localStorage.setItem(key, typeof data === 'string' ? data : JSON.stringify(data));

  // If user is authenticated, sync to firestore as well
  if (userId) {
    try {
      if (key === 'planned_trip') {
        const tripRef = doc(db, 'trips', userId);
        await setDoc(tripRef, {
          userId,
          ...data,
          updatedAt: new Date()
        }, { merge: true });
        if (data.budget) {
          localStorage.setItem('budget_total', data.budget.toString());
        }
      } else if (key === 'budget_expenses') {
        const expensesRef = doc(db, 'expenses', userId);
        await setDoc(expensesRef, {
          userId,
          expenses: data,
          updatedAt: new Date()
        }, { merge: true });
      } else if (key === 'favorites_list') {
        const favsRef = doc(db, 'favorites', userId);
        await setDoc(favsRef, {
          userId,
          favorites: data,
          updatedAt: new Date()
        }, { merge: true });
      } else if (key === 'map_markers') {
        const markersRef = doc(db, 'markers', userId);
        await setDoc(markersRef, {
          userId,
          markers: data,
          updatedAt: new Date()
        }, { merge: true });
      }
    } catch (err) {
      console.error(`Error saving ${key} to Firestore:`, err);
    }
  }
}
