import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '@/types/database';
import { AgritracStore } from '@/lib/store';
import { useLanguage } from './LanguageContext';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  role: UserRole;
  login: (role: UserRole, identifier: string, isFirstTime?: boolean) => void;
  register: (role: UserRole, data: Partial<UserProfile>) => void;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  updateProfile: (data: Partial<UserProfile>) => void;
  refreshUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => AgritracStore.getCurrentUser());
  const { setLanguage, setShowOnboardingModal } = useLanguage();

  const refreshUser = () => {
    const freshUser = AgritracStore.getCurrentUser();
    setUser(freshUser);
  };

  useEffect(() => {
    if (user?.preferred_language) {
      setLanguage(user.preferred_language);
    }
  }, []);

  useEffect(() => {
    const handleSync = (e?: Event) => {
      const freshUser = (e as CustomEvent)?.detail || AgritracStore.getCurrentUser();
      setUser(freshUser);
    };

    window.addEventListener('agritrac:user-updated', handleSync);
    window.addEventListener('storage', handleSync);

    return () => {
      window.removeEventListener('agritrac:user-updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const login = (role: UserRole, identifier: string, isFirstTime = false) => {
    const allProfiles = AgritracStore.getAllProfiles();
    let matched = allProfiles.find(p => p.role === role && (p.phone === identifier || p.email === identifier));

    if (!matched) {
      // Find default profile for that role
      matched = allProfiles.find(p => p.role === role) || AgritracStore.switchRole(role);
    }

    if (isFirstTime) {
      matched = {
        ...matched,
        has_completed_language_onboarding: false
      };
    }

    AgritracStore.setCurrentUser(matched);
    setUser(matched);
    setLanguage(matched.preferred_language || 'hi');

    // If farmer has not completed language onboarding, prompt modal/screen
    if (role === 'farmer' && !matched.has_completed_language_onboarding) {
      setShowOnboardingModal(true);
    }
  };

  const register = (role: UserRole, data: Partial<UserProfile>) => {
    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      full_name: data.full_name || 'नया किसान (New Farmer)',
      phone: data.phone || '+91 98000 00000',
      email: data.email,
      role: role,
      preferred_language: 'hi',
      has_completed_language_onboarding: false, // forces onboarding screen
      village: data.village || 'रामपुर (Rampur)',
      district: data.district || 'करनाल (Karnal)',
      state: data.state || 'हरियाणा (Haryana)',
      postal_code: data.postal_code || '132001',
      is_verified: true,
      created_at: new Date().toISOString(),
    };

    AgritracStore.setCurrentUser(newUser);
    setUser(newUser);
    setLanguage('hi');

    // New farmer registration immediately triggers the mandatory language selection screen
    if (role === 'farmer') {
      setShowOnboardingModal(true);
    }
  };

  const logout = () => {
    // Return to default farmer or reset session
    const defaultFarmer = AgritracStore.getAllProfiles().find(p => p.role === 'farmer')!;
    AgritracStore.setCurrentUser(defaultFarmer);
    setUser(defaultFarmer);
  };

  const switchRole = (newRole: UserRole) => {
    const target = AgritracStore.switchRole(newRole);
    setUser(target);
    setLanguage(target.preferred_language || 'hi');
  };

  const updateProfile = (data: Partial<UserProfile>) => {
    const updated = AgritracStore.updateUserProfile(data);
    setUser(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        role: user?.role || 'farmer',
        login,
        register,
        logout,
        switchRole,
        updateProfile,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
