import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithCustomToken,
  GoogleAuthProvider,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('Auth state changed:', user);
      if (user) {
        console.log('User object properties:', Object.keys(user));
        console.log('User UID:', user.uid);
        console.log('User email:', user.email);
        console.log('User displayName:', user.displayName);
        console.log('User constructor:', user.constructor.name);
        
        console.log('User authenticated, fetching Firestore document for UID:', user.uid);
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            console.log('User document found, merging with profile data');
            console.log('Firestore data:', userDoc.data());
            setCurrentUser({ ...user, ...userDoc.data() });
          } else {
            console.log('No user document found, using basic user data');
            setCurrentUser(user);
          }
        } catch (error) {
          console.log('Error fetching user document:', error.message);
          console.log('Using basic user data due to error');
          setCurrentUser(user);
        }
      } else {
        console.log('User signed out');
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signUp = async () => {
    // Disable new signups - only existing users can sign in
    throw new Error('New registrations are currently disabled. Only existing users can sign in.');
  };

  const signIn = async (email, password) => {
    return await signInWithEmailAndPassword(auth, email, password);
  };

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);

    const userDoc = await getDoc(doc(db, 'users', result.user.uid));
    if (!userDoc.exists()) {
      // Disable new Google signups - only existing Google users can sign in
      await auth.signOut(); // Sign out the new user
      throw new Error('New registrations are currently disabled. Only existing users can sign in.');
    }

    return result;
  };

  const signInWithTeachable = async (customToken) => {
    const result = await signInWithCustomToken(auth, customToken);
    return result;
  };

  const logout = async () => {
    return await signOut(auth);
  };

  const resetPassword = async (email) => {
    return await sendPasswordResetEmail(auth, email);
  };

  const updateUserProfile = async (uid, data) => {
    await setDoc(doc(db, 'users', uid), data, { merge: true });
    
    if (currentUser && currentUser.uid === uid) {
      setCurrentUser(prev => ({ ...prev, ...data }));
    }
  };

  const value = {
    currentUser,
    loading,
    signUp,
    signIn,
    signInWithGoogle,
    signInWithTeachable,
    logout,
    resetPassword,
    updateUserProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
