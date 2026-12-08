'use client';

import { useState, useEffect, useCallback } from 'react';
import type { UserProfile, UserRole } from '@/lib/types';

const AUTH_KEY = 'med7_auth_session';
const USERS_KEY = 'med7_registered_users';

export interface AuthAccount {
  email: string;
  password: string;
  name: string;
  role: string;
  department: string;
  userType: UserRole;
}

export const DEMO_ACCOUNTS: Record<string, AuthAccount> = {
  'doctor@med7.com': {
    email: 'doctor@med7.com',
    password: 'doctor123',
    name: 'Dr. Sarah Mitchell, MD',
    role: 'Chief Endocrinologist',
    department: 'Endocrinology & Diabetes Care',
    userType: 'doctor',
  },
  'patient@med7.com': {
    email: 'patient@med7.com',
    password: 'patient123',
    name: 'John Carter',
    role: 'Patient',
    department: 'General Medicine',
    userType: 'patient',
  },
};

export const defaultDoctorProfile: UserProfile = {
  name: 'Dr. Sarah Mitchell, MD',
  role: 'Chief Endocrinologist',
  email: 'doctor@med7.com',
  department: 'Endocrinology & Diabetes Care',
  userType: 'doctor',
};

export const defaultPatientProfile: UserProfile = {
  name: 'John Carter',
  role: 'Patient',
  email: 'patient@med7.com',
  department: 'General Medicine',
  userType: 'patient',
};

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize session from localStorage
  useEffect(() => {
    try {
      const storedSession = localStorage.getItem(AUTH_KEY);
      if (storedSession) {
        const parsed = JSON.parse(storedSession) as UserProfile;
        setProfile(parsed);
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
        setProfile(null);
      }
    } catch {
      setIsAuthenticated(false);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(
    async (
      email: string,
      password?: string,
      userType: UserRole = 'doctor',
      name?: string,
      department?: string
    ): Promise<{ success: boolean; error?: string; profile?: UserProfile }> => {
      const cleanEmail = email.trim().toLowerCase();
      const cleanPass = password?.trim() || '';

      // Check static demo accounts first
      const demoMatch = DEMO_ACCOUNTS[cleanEmail];
      if (demoMatch) {
        if (cleanPass && demoMatch.password !== cleanPass) {
          return { success: false, error: 'Incorrect password for demo account.' };
        }
        const userProfile: UserProfile = {
          name: demoMatch.name,
          role: demoMatch.role,
          email: demoMatch.email,
          department: demoMatch.department,
          userType: demoMatch.userType,
        };
        setProfile(userProfile);
        setIsAuthenticated(true);
        localStorage.setItem(AUTH_KEY, JSON.stringify(userProfile));
        return { success: true, profile: userProfile };
      }

      // Check dynamically registered local accounts
      try {
        const storedUsersRaw = localStorage.getItem(USERS_KEY);
        const storedUsers: Record<string, AuthAccount> = storedUsersRaw ? JSON.parse(storedUsersRaw) : {};
        const localMatch = storedUsers[cleanEmail];
        if (localMatch) {
          if (cleanPass && localMatch.password !== cleanPass) {
            return { success: false, error: 'Incorrect password.' };
          }
          const userProfile: UserProfile = {
            name: localMatch.name,
            role: localMatch.role,
            email: localMatch.email,
            department: localMatch.department,
            userType: localMatch.userType,
          };
          setProfile(userProfile);
          setIsAuthenticated(true);
          localStorage.setItem(AUTH_KEY, JSON.stringify(userProfile));
          return { success: true, profile: userProfile };
        }
      } catch {
        // Fall through
      }

      // Fallback: If user enters an arbitrary valid email and password in demo mode
      const defaults = userType === 'patient' ? defaultPatientProfile : defaultDoctorProfile;
      const userProfile: UserProfile = {
        name: name || (cleanEmail.split('@')[0].charAt(0).toUpperCase() + cleanEmail.split('@')[0].slice(1)),
        role: defaults.role,
        email: cleanEmail,
        department: department || defaults.department,
        userType: userType,
      };

      setProfile(userProfile);
      setIsAuthenticated(true);
      localStorage.setItem(AUTH_KEY, JSON.stringify(userProfile));
      return { success: true, profile: userProfile };
    },
    []
  );

  const register = useCallback(
    async (
      account: { name: string; email: string; password: string; userType: UserRole; department?: string }
    ): Promise<{ success: boolean; error?: string; profile?: UserProfile }> => {
      const cleanEmail = account.email.trim().toLowerCase();
      
      const newAccount: AuthAccount = {
        email: cleanEmail,
        password: account.password,
        name: account.name,
        role: account.userType === 'doctor' ? 'Healthcare Professional' : 'Patient',
        department: account.department || (account.userType === 'doctor' ? 'Clinical Medicine' : 'General Medicine'),
        userType: account.userType,
      };

      try {
        const storedUsersRaw = localStorage.getItem(USERS_KEY);
        const storedUsers: Record<string, AuthAccount> = storedUsersRaw ? JSON.parse(storedUsersRaw) : {};
        storedUsers[cleanEmail] = newAccount;
        localStorage.setItem(USERS_KEY, JSON.stringify(storedUsers));
      } catch {
        // storage fallback
      }

      const userProfile: UserProfile = {
        name: newAccount.name,
        role: newAccount.role,
        email: newAccount.email,
        department: newAccount.department,
        userType: newAccount.userType,
      };

      setProfile(userProfile);
      setIsAuthenticated(true);
      localStorage.setItem(AUTH_KEY, JSON.stringify(userProfile));
      return { success: true, profile: userProfile };
    },
    []
  );

  const logout = useCallback(async () => {
    localStorage.removeItem(AUTH_KEY);
    setIsAuthenticated(false);
    setProfile(null);
  }, []);

  const updateProfile = useCallback((updated: UserProfile) => {
    setProfile(updated);
    localStorage.setItem(AUTH_KEY, JSON.stringify(updated));
  }, []);

  const isPatient = profile?.userType === 'patient';
  const isDoctor = profile?.userType === 'doctor';

  return {
    isAuthenticated,
    profile: profile || defaultDoctorProfile,
    loading,
    login,
    register,
    logout,
    updateProfile,
    isPatient,
    isDoctor,
  };
}
