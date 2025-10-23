
'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth'; // Correct import
import { useAuth } from '@/firebase/provider'; // Use this to get the auth instance

export interface UseUserResult {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
}

/**
 * React hook to get the current authenticated user from Firebase.
 * @returns {UseUserResult} An object containing the user, loading state, and error.
 */
export function useUser(): UseUserResult {
  const auth = useAuth(); // Get auth instance from context
  const [user, setUser] = useState<User | null>(auth.currentUser); // Initialize with currentUser
  const [isLoading, setIsLoading] = useState<boolean>(!auth.currentUser); // Start loading only if user is not already available
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // If user is already available, no need to set up a listener again initially
    if (user) {
      setIsLoading(false);
    }
    
    // onAuthStateChanged returns an unsubscriber
    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        setUser(firebaseUser); // This will be null if logged out, or User object if logged in
        setIsLoading(false);
        setError(null); // Clear any previous error
      },
      (error) => {
        console.error("useUser - onAuthStateChanged error:", error);
        setError(error);
        setIsLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [auth, user]); // Rerun effect if auth instance changes

  return { user, isLoading, error };
}
