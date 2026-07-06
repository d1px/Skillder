import {
  type BrowseListingsQuery,
  type CreateListingInput,
  type UpdateListingInput,
} from '@skillder/shared';
import { type Request, type Response } from 'express';
import * as listingService from '../services/listing.service.js';
import { sendOk } from '../utils/respond.js';

export const browse = async (req: Request, res: Response): Promise<void> => {
  const result = await listingService.browseListings(req.validatedQuery as BrowseListingsQuery);
  sendOk(res, result);
};

export const detail = async (req: Request, res: Response): Promise<void> => {
  const listing = await listingService.getListing(req.params.id as string);
  sendOk(res, listing);
};

export const create = async (req: Request, res: Response): Promise<void> => {
  const listing = await listingService.createListing(req.user!.id, req.body as CreateListingInput);
  sendOk(res, listing, 'Listing created', 201);
};

export const update = async (req: Request, res: Response): Promise<void> => {
  const listing = await listingService.updateListing(
    req.params.id as string,
    req.user!.id,
    req.user!.role,
    req.body as UpdateListingInput,
  );
  sendOk(res, listing, 'Listing updated');
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  await listingService.deleteListing(req.params.id as string, req.user!.id, req.user!.role);
  sendOk(res, null, 'Listing deleted');
};
