import {
  type ApiEnvelope,
  type Listing,
  type ListingDetail,
  type Paginated,
} from '@skillder/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { type ListingCardData } from '@/components/skill-listing-card';
import { gradientFor } from '@/components/ui/avatar';
import { api } from '@/lib/api';

const unwrap = <T>(envelope: ApiEnvelope<T>): T => {
  if (!envelope.success || envelope.data === null) {
    throw new Error(envelope.message);
  }
  return envelope.data;
};

/**
 * Browse params exactly as they appear in the URL — strings only. The URL is
 * the single source of truth for filter state (shareable, back-button
 * friendly), and the server validates/coerces via the shared schema.
 */
export type BrowseParams = Partial<
  Record<'q' | 'categories' | 'format' | 'city' | 'minRating' | 'sort' | 'page', string>
>;

export const fetchListings = async (params: BrowseParams): Promise<Paginated<Listing>> => {
  const res = await api.get<ApiEnvelope<Paginated<Listing>>>('/listings', { params });
  return unwrap(res.data);
};

export const useListings = (params: BrowseParams) =>
  useQuery({
    queryKey: ['listings', params],
    queryFn: () => fetchListings(params),
    // Keep the previous page on screen while the next loads — no layout flash.
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

export const fetchListing = async (id: string): Promise<ListingDetail> => {
  const res = await api.get<ApiEnvelope<ListingDetail>>(`/listings/${id}`);
  return unwrap(res.data);
};

export const useListing = (id: string) =>
  useQuery({
    queryKey: ['listing', id],
    queryFn: () => fetchListing(id),
    staleTime: 60_000,
  });

const initialsOf = (name: string): string =>
  name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

/** Adapts the API DTO to the presentational card the design system ships. */
export const toCardData = (listing: Listing): ListingCardData => ({
  title: listing.title,
  category: listing.category,
  format: listing.format,
  looking: listing.looking,
  user: {
    name: listing.owner.name,
    initials: initialsOf(listing.owner.name),
    gradient: gradientFor(listing.owner.name),
    rating: listing.owner.rating.average,
    city: listing.owner.city,
  },
});
