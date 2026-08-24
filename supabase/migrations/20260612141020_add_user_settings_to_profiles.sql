ALTER TABLE profiles
ADD COLUMN avatar_url TEXT;

ALTER TABLE profiles
ADD COLUMN theme_type TEXT DEFAULT 'default';

ALTER TABLE profiles
ADD COLUMN theme_image_url TEXT;

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('theme-images', 'theme-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for avatars
CREATE POLICY "avatar_select_public" ON storage.objects FOR SELECT
  TO public USING (bucket_id = 'avatars');

CREATE POLICY "avatar_insert_authenticated" ON storage.objects FOR INSERT
  TO authenticated WITH CHECK (bucket_id = 'avatars');

CREATE POLICY "avatar_update_own" ON storage.objects FOR UPDATE
  TO authenticated USING (bucket_id = 'avatars');

CREATE POLICY "avatar_delete_own" ON storage.objects FOR DELETE
  TO authenticated USING (bucket_id = 'avatars');

-- Storage policies for theme-images
CREATE POLICY "theme_select_public" ON storage.objects FOR SELECT
  TO public USING (bucket_id = 'theme-images');

CREATE POLICY "theme_insert_authenticated" ON storage.objects FOR INSERT
  TO authenticated WITH CHECK (bucket_id = 'theme-images');

CREATE POLICY "theme_update_own" ON storage.objects FOR UPDATE
  TO authenticated USING (bucket_id = 'theme-images');

CREATE POLICY "theme_delete_own" ON storage.objects FOR DELETE
  TO authenticated USING (bucket_id = 'theme-images');
