-- Designer können ihr eigenes Profil immer lesen (auch wenn is_visible = false)
CREATE POLICY "Designers can view own profile"
ON public.designer_profiles
FOR SELECT
TO authenticated
USING (user_id = auth.uid());