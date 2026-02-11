-- Alter ride_bookings if created with old column names (date, time, notes)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ride_bookings' AND column_name = 'date'
  ) THEN
    ALTER TABLE ride_bookings RENAME COLUMN date TO pickup_date;
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ride_bookings' AND column_name = 'time'
  ) THEN
    ALTER TABLE ride_bookings RENAME COLUMN time TO pickup_time;
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ride_bookings' AND column_name = 'notes'
  ) THEN
    ALTER TABLE ride_bookings RENAME COLUMN notes TO additional_info;
  END IF;
  -- Add flight_number if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ride_bookings' AND column_name = 'flight_number'
  ) THEN
    ALTER TABLE ride_bookings ADD COLUMN flight_number TEXT;
  END IF;
  -- Add duration_hours if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ride_bookings' AND column_name = 'duration_hours'
  ) THEN
    ALTER TABLE ride_bookings ADD COLUMN duration_hours INTEGER;
  END IF;
  -- Add pickup location columns if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ride_bookings' AND column_name = 'pickup_formatted_address'
  ) THEN
    ALTER TABLE ride_bookings ADD COLUMN pickup_formatted_address TEXT;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ride_bookings' AND column_name = 'pickup_lat'
  ) THEN
    ALTER TABLE ride_bookings ADD COLUMN pickup_lat DOUBLE PRECISION;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ride_bookings' AND column_name = 'pickup_lng'
  ) THEN
    ALTER TABLE ride_bookings ADD COLUMN pickup_lng DOUBLE PRECISION;
  END IF;
  -- Add destination columns if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ride_bookings' AND column_name = 'destination_place_id'
  ) THEN
    ALTER TABLE ride_bookings ADD COLUMN destination_place_id TEXT;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ride_bookings' AND column_name = 'destination_formatted_address'
  ) THEN
    ALTER TABLE ride_bookings ADD COLUMN destination_formatted_address TEXT;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ride_bookings' AND column_name = 'destination_lat'
  ) THEN
    ALTER TABLE ride_bookings ADD COLUMN destination_lat DOUBLE PRECISION;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ride_bookings' AND column_name = 'destination_lng'
  ) THEN
    ALTER TABLE ride_bookings ADD COLUMN destination_lng DOUBLE PRECISION;
  END IF;
END $$;
