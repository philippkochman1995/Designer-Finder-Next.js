
-- Ensure pgcrypto functions are available in Supabase-managed extension schema
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- Insert 10 test users into auth.users (trigger creates profiles automatically)
INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, created_at, updated_at, aud, role, raw_user_meta_data)
VALUES
('b1111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000000', 'julia.berger@test.at', extensions.crypt('TestPass123!', extensions.gen_salt('bf')), now(), now(), now(), 'authenticated', 'authenticated', '{"full_name":"Julia Berger"}'::jsonb),
('b2222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-000000000000', 'stefan.wagner@test.at', extensions.crypt('TestPass123!', extensions.gen_salt('bf')), now(), now(), now(), 'authenticated', 'authenticated', '{"full_name":"Stefan Wagner"}'::jsonb),
('b3333333-3333-3333-3333-333333333333', '00000000-0000-0000-0000-000000000000', 'sophie.moser@test.at', extensions.crypt('TestPass123!', extensions.gen_salt('bf')), now(), now(), now(), 'authenticated', 'authenticated', '{"full_name":"Sophie Moser"}'::jsonb),
('b4444444-4444-4444-4444-444444444444', '00000000-0000-0000-0000-000000000000', 'david.bauer@test.at', extensions.crypt('TestPass123!', extensions.gen_salt('bf')), now(), now(), now(), 'authenticated', 'authenticated', '{"full_name":"David Bauer"}'::jsonb),
('b5555555-5555-5555-5555-555555555555', '00000000-0000-0000-0000-000000000000', 'nina.steiner@test.at', extensions.crypt('TestPass123!', extensions.gen_salt('bf')), now(), now(), now(), 'authenticated', 'authenticated', '{"full_name":"Nina Steiner"}'::jsonb),
('b6666666-6666-6666-6666-666666666666', '00000000-0000-0000-0000-000000000000', 'lukas.fischer@test.at', extensions.crypt('TestPass123!', extensions.gen_salt('bf')), now(), now(), now(), 'authenticated', 'authenticated', '{"full_name":"Lukas Fischer"}'::jsonb),
('b7777777-7777-7777-7777-777777777777', '00000000-0000-0000-0000-000000000000', 'lisa.huber@test.at', extensions.crypt('TestPass123!', extensions.gen_salt('bf')), now(), now(), now(), 'authenticated', 'authenticated', '{"full_name":"Lisa Huber"}'::jsonb),
('b8888888-8888-8888-8888-888888888888', '00000000-0000-0000-0000-000000000000', 'michael.auer@test.at', extensions.crypt('TestPass123!', extensions.gen_salt('bf')), now(), now(), now(), 'authenticated', 'authenticated', '{"full_name":"Michael Auer"}'::jsonb),
('b9999999-9999-9999-9999-999999999999', '00000000-0000-0000-0000-000000000000', 'sarah.pichler@test.at', extensions.crypt('TestPass123!', extensions.gen_salt('bf')), now(), now(), now(), 'authenticated', 'authenticated', '{"full_name":"Sarah Pichler"}'::jsonb),
('baaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '00000000-0000-0000-0000-000000000000', 'max.wimmer@test.at', extensions.crypt('TestPass123!', extensions.gen_salt('bf')), now(), now(), now(), 'authenticated', 'authenticated', '{"full_name":"Max Wimmer"}'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- Update profiles with avatar URLs (trigger already created basic profiles)
UPDATE profiles SET avatar_url = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200', full_name = 'Julia Berger' WHERE id = 'b1111111-1111-1111-1111-111111111111';
UPDATE profiles SET avatar_url = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200', full_name = 'Stefan Wagner' WHERE id = 'b2222222-2222-2222-2222-222222222222';
UPDATE profiles SET avatar_url = 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200', full_name = 'Sophie Moser' WHERE id = 'b3333333-3333-3333-3333-333333333333';
UPDATE profiles SET avatar_url = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200', full_name = 'David Bauer' WHERE id = 'b4444444-4444-4444-4444-444444444444';
UPDATE profiles SET avatar_url = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200', full_name = 'Nina Steiner' WHERE id = 'b5555555-5555-5555-5555-555555555555';
UPDATE profiles SET avatar_url = 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200', full_name = 'Lukas Fischer' WHERE id = 'b6666666-6666-6666-6666-666666666666';
UPDATE profiles SET avatar_url = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200', full_name = 'Lisa Huber' WHERE id = 'b7777777-7777-7777-7777-777777777777';
UPDATE profiles SET avatar_url = 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200', full_name = 'Michael Auer' WHERE id = 'b8888888-8888-8888-8888-888888888888';
UPDATE profiles SET avatar_url = 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200', full_name = 'Sarah Pichler' WHERE id = 'b9999999-9999-9999-9999-999999999999';
UPDATE profiles SET avatar_url = 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=200', full_name = 'Max Wimmer' WHERE id = 'baaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';

-- Add designer roles
INSERT INTO user_roles (user_id, role) VALUES
('b1111111-1111-1111-1111-111111111111', 'designer'),
('b2222222-2222-2222-2222-222222222222', 'designer'),
('b3333333-3333-3333-3333-333333333333', 'designer'),
('b4444444-4444-4444-4444-444444444444', 'designer'),
('b5555555-5555-5555-5555-555555555555', 'designer'),
('b6666666-6666-6666-6666-666666666666', 'designer'),
('b7777777-7777-7777-7777-777777777777', 'designer'),
('b8888888-8888-8888-8888-888888888888', 'designer'),
('b9999999-9999-9999-9999-999999999999', 'designer'),
('baaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'designer')
ON CONFLICT DO NOTHING;

-- Create designer profiles with complete data (all 8 required fields filled for visibility)
INSERT INTO designer_profiles (id, user_id, profession, budget_level, tagline, bio, city, bundesland, is_visible, street)
VALUES
('d1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'webdesign', '€€', 'Kreative Webdesignerin aus Wien', 'Ich gestalte moderne, responsive Websites mit Fokus auf UX und Performance. Über 5 Jahre Erfahrung.', 'Wien', 'Wien', true, 'Mariahilfer Str. 45'),
('d2222222-2222-2222-2222-222222222222', 'b2222222-2222-2222-2222-222222222222', 'fotografie', '€€€', 'Professioneller Fotograf für Events & Portraits', 'Spezialisiert auf Hochzeiten, Firmenevents und Portraitfotografie in ganz Österreich.', 'Salzburg', 'Salzburg', true, 'Getreidegasse 12'),
('d3333333-3333-3333-3333-333333333333', 'b3333333-3333-3333-3333-333333333333', 'grafikdesign', '€', 'Frische Designs für junge Marken', 'Branding, Logo-Design und Print – ich helfe Startups, eine starke visuelle Identität aufzubauen.', 'Graz', 'Steiermark', true, 'Herrengasse 8'),
('d4444444-4444-4444-4444-444444444444', 'b4444444-4444-4444-4444-444444444444', 'videografie', '€€€', 'Cinematic Storytelling aus Tirol', 'Imagefilme, Dokumentationen und Social-Media-Content auf höchstem Niveau.', 'Innsbruck', 'Tirol', true, 'Maria-Theresien-Str. 20'),
('d5555555-5555-5555-5555-555555555555', 'b5555555-5555-5555-5555-555555555555', 'illustration', '€€', 'Digitale Illustratorin mit Liebe zum Detail', 'Von Editorial Illustration bis Kinderbuch – ich erwecke Geschichten zum Leben.', 'Linz', 'Oberösterreich', true, 'Landstraße 33'),
('d6666666-6666-6666-6666-666666666666', 'b6666666-6666-6666-6666-666666666666', 'animation', '€€', 'Motion Designer für digitale Medien', '2D/3D Animationen, Erklärvideos und interaktive Inhalte für Web und Social Media.', 'Klagenfurt', 'Kärnten', true, 'Alter Platz 5'),
('d7777777-7777-7777-7777-777777777777', 'b7777777-7777-7777-7777-777777777777', '3d_artist', '€€€', '3D-Visualisierungen für Architektur & Produkt', 'Fotorealistische 3D-Renderings und Animationen für Architektur- und Produktpräsentationen.', 'Bregenz', 'Vorarlberg', true, 'Kornmarktstraße 1'),
('d8888888-8888-8888-8888-888888888888', 'b8888888-8888-8888-8888-888888888888', 'grafikdesign', '€€', 'Corporate Design & Branding Experte', 'Umfassende Markenentwicklung von der Strategie bis zur Umsetzung. Fokus auf KMUs.', 'St. Pölten', 'Niederösterreich', true, 'Rathausplatz 2'),
('d9999999-9999-9999-9999-999999999999', 'b9999999-9999-9999-9999-999999999999', 'webdesign', '€', 'UI/UX Design für Apps & Websites', 'User-centered Design mit Fokus auf Usability und Conversion-Optimierung.', 'Eisenstadt', 'Burgenland', true, 'Hauptstraße 15'),
('daaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'baaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'fotografie', '€€', 'Food & Lifestyle Fotograf', 'Foodfotografie, Produktfotos und Lifestyle-Aufnahmen für Gastronomie und E-Commerce.', 'Villach', 'Kärnten', true, 'Hauptplatz 7')
ON CONFLICT (user_id) DO NOTHING;

-- Add portfolio images (3 per designer)
INSERT INTO portfolio_images (designer_id, image_url, industry, display_order) VALUES
-- Julia Berger - Webdesign
('d1111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800', 'technologie', 0),
('d1111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1522542550221-31fd19575a2d?w=800', 'handel', 1),
('d1111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1559028012-481c04fa702d?w=800', 'gesundheit', 2),
-- Stefan Wagner - Fotografie
('d2222222-2222-2222-2222-222222222222', 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800', 'events', 0),
('d2222222-2222-2222-2222-222222222222', 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800', 'events', 1),
('d2222222-2222-2222-2222-222222222222', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800', 'mode', 2),
-- Sophie Moser - Grafikdesign
('d3333333-3333-3333-3333-333333333333', 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800', 'handel', 0),
('d3333333-3333-3333-3333-333333333333', 'https://images.unsplash.com/photo-1634942537034-2531766767d1?w=800', 'kunst_kultur', 1),
('d3333333-3333-3333-3333-333333333333', 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800', 'technologie', 2),
-- David Bauer - Videografie
('d4444444-4444-4444-4444-444444444444', 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800', 'tourismus_gastronomie', 0),
('d4444444-4444-4444-4444-444444444444', 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800', 'events', 1),
('d4444444-4444-4444-4444-444444444444', 'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=800', 'kunst_kultur', 2),
-- Nina Steiner - Illustration
('d5555555-5555-5555-5555-555555555555', 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800', 'kunst_kultur', 0),
('d5555555-5555-5555-5555-555555555555', 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800', 'soziales', 1),
('d5555555-5555-5555-5555-555555555555', 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800', 'handel', 2),
-- Lukas Fischer - Animation
('d6666666-6666-6666-6666-666666666666', 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800', 'technologie', 0),
('d6666666-6666-6666-6666-666666666666', 'https://images.unsplash.com/photo-1551269901-5c5e14c25df7?w=800', 'gesundheit', 1),
('d6666666-6666-6666-6666-666666666666', 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800', 'finanzen_recht', 2),
-- Lisa Huber - 3D Artist
('d7777777-7777-7777-7777-777777777777', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800', 'immobilien', 0),
('d7777777-7777-7777-7777-777777777777', 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800', 'immobilien', 1),
('d7777777-7777-7777-7777-777777777777', 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=800', 'technologie', 2),
-- Michael Auer - Grafikdesign
('d8888888-8888-8888-8888-888888888888', 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800', 'handel', 0),
('d8888888-8888-8888-8888-888888888888', 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=800', 'finanzen_recht', 1),
('d8888888-8888-8888-8888-888888888888', 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=800', 'handwerk', 2),
-- Sarah Pichler - Webdesign
('d9999999-9999-9999-9999-999999999999', 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800', 'technologie', 0),
('d9999999-9999-9999-9999-999999999999', 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800', 'handel', 1),
('d9999999-9999-9999-9999-999999999999', 'https://images.unsplash.com/photo-1555421689-d68471e189f2?w=800', 'umwelt', 2),
-- Max Wimmer - Fotografie
('daaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800', 'tourismus_gastronomie', 0),
('daaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800', 'tourismus_gastronomie', 1),
('daaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800', 'mode', 2)
ON CONFLICT DO NOTHING;
