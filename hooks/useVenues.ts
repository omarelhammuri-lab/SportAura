import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Venue, Court, VenueWithCourts } from '@/types';

export function useVenues() {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchVenues();
  }, []);

  const fetchVenues = async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from('venues')
      .select('*')
      .eq('active', true)
      .order('name');
    if (err) setError(err.message);
    else setVenues(data as Venue[]);
    setLoading(false);
  };

  return { venues, loading, error, refetch: fetchVenues };
}

export function useVenueDetail(venueId: string) {
  const [venue, setVenue] = useState<VenueWithCourts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (venueId) fetchVenueDetail();
  }, [venueId]);

  const fetchVenueDetail = async () => {
    setLoading(true);
    const { data: venueData, error: venueErr } = await supabase
      .from('venues')
      .select('*')
      .eq('id', venueId)
      .single();

    if (venueErr) {
      setError(venueErr.message);
      setLoading(false);
      return;
    }

    const { data: courtsData, error: courtsErr } = await supabase
      .from('courts')
      .select('*')
      .eq('venue_id', venueId)
      .eq('active', true)
      .order('name');

    if (courtsErr) {
      setError(courtsErr.message);
      setLoading(false);
      return;
    }

    setVenue({
      ...(venueData as Venue),
      courts: courtsData as Court[],
    });
    setLoading(false);
  };

  return { venue, loading, error, refetch: fetchVenueDetail };
}
