import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type UserRole = 'admin' | 'user' | null;

export interface UserRoleState {
  role: UserRole;
  isAdmin: boolean;
  isLoading: boolean;
  userId: string | null;
  userName: string | null;
}

export const useUserRole = () => {
  const [state, setState] = useState<UserRoleState>({
    role: null,
    isAdmin: false,
    isLoading: true,
    userId: null,
    userName: null,
  });

  useEffect(() => {
    const checkUserRole = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          setState({
            role: null,
            isAdmin: false,
            isLoading: false,
            userId: null,
            userName: null,
          });
          return;
        }

        // Get user's role from user_roles table
        const { data: roleData } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .single();

        // Get user's name from profiles table
        const { data: profileData } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', user.id)
          .single();

        const role = (roleData?.role as UserRole) || 'user';
        
        setState({
          role,
          isAdmin: role === 'admin',
          isLoading: false,
          userId: user.id,
          userName: profileData?.full_name || user.email?.split('@')[0] || 'User',
        });
      } catch (error) {
        console.error('Error checking user role:', error);
        setState(prev => ({ ...prev, isLoading: false }));
      }
    };

    checkUserRole();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      checkUserRole();
    });

    return () => subscription.unsubscribe();
  }, []);

  return state;
};
