-- 1. Profiles (Drivers)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    full_name TEXT NOT NULL,
    company_name TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Inspections (The Master Record)
CREATE TABLE public.inspections (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    driver_id UUID REFERENCES public.profiles(id) NOT NULL,
    vehicle_reg TEXT NOT NULL,
    vehicle_model TEXT NOT NULL,
    has_trailer BOOLEAN DEFAULT FALSE NOT NULL,
    trailer_reg TEXT,
    odometer_reading INT NOT NULL,
    status TEXT CHECK (status IN ('Nil Defect', 'Defective')) DEFAULT 'Nil Defect' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- 3. Inspection_Items (The individual check results)
CREATE TABLE public.inspection_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    inspection_id UUID REFERENCES public.inspections(id) ON DELETE CASCADE NOT NULL,
    item_code TEXT NOT NULL,
    category TEXT NOT NULL,
    label TEXT NOT NULL,
    is_passed BOOLEAN NOT NULL,
    notes TEXT,
    photo_url TEXT
);

-- Turn on RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inspection_items ENABLE ROW LEVEL SECURITY;

-- Profile Policies
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Inspections Policies (Immutable)
CREATE POLICY "Users can view own inspections" ON public.inspections FOR SELECT USING (auth.uid() = driver_id);
CREATE POLICY "Users can insert own inspections" ON public.inspections FOR INSERT WITH CHECK (auth.uid() = driver_id);

-- Inspection Items Policies (Immutable)
CREATE POLICY "Users can view own inspection items" ON public.inspection_items FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.inspections i
    WHERE i.id = inspection_items.inspection_id AND i.driver_id = auth.uid()
  )
);
CREATE POLICY "Users can insert inspection items" ON public.inspection_items FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.inspections i
    WHERE i.id = inspection_items.inspection_id AND i.driver_id = auth.uid()
  )
);
