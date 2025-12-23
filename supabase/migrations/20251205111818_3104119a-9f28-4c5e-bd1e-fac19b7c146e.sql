-- Create admins table
CREATE TABLE public.admins (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  added_by TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to view admins (to check if they are admin)
CREATE POLICY "Anyone can view admins" 
ON public.admins 
FOR SELECT 
USING (true);

-- Only admins can insert new admins
CREATE POLICY "Admins can add new admins" 
ON public.admins 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.admins WHERE email = auth.jwt()->>'email'
  )
  OR 
  NOT EXISTS (SELECT 1 FROM public.admins)
);

-- Only admins can delete admins
CREATE POLICY "Admins can delete admins" 
ON public.admins 
FOR DELETE 
USING (
  EXISTS (
    SELECT 1 FROM public.admins WHERE email = auth.jwt()->>'email'
  )
);

-- Insert the initial admin
INSERT INTO public.admins (email, added_by) 
VALUES ('goutampoojari031@gmail.com', 'system');