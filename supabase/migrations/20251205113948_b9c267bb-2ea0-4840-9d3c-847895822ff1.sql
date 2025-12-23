-- Add notification settings columns to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS notifications_enabled boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS tips_enabled boolean DEFAULT false;

-- Note: admin_users table already exists as 'admins' table with the default admin email