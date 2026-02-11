-- Create ride_bookings table for Schedule Your Ride form submissions
CREATE TABLE IF NOT EXISTS ride_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  service_type TEXT NOT NULL,
  pickup_date TEXT,
  pickup_time TEXT,
  pickup_formatted_address TEXT,
  pickup_lat DOUBLE PRECISION,
  pickup_lng DOUBLE PRECISION,
  flight_number TEXT,
  duration_hours INTEGER,
  reference_code TEXT,
  additional_info TEXT,
  destination_place_id TEXT,
  destination_formatted_address TEXT,
  destination_lat DOUBLE PRECISION,
  destination_lng DOUBLE PRECISION,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE ride_bookings ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to insert their own bookings (user_id optional for edge cases)
CREATE POLICY "Users can insert own ride bookings"
  ON ride_bookings FOR INSERT
  TO authenticated
  WITH CHECK (user_id IS NULL OR auth.uid() = user_id);

-- Allow authenticated users to read their own bookings
CREATE POLICY "Users can read own ride bookings"
  ON ride_bookings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Allow authenticated users to update their own bookings (e.g. destination)
CREATE POLICY "Users can update own ride bookings"
  ON ride_bookings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
