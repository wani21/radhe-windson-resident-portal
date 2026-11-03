import { Request, Response, NextFunction } from 'express';
import { residentService } from './resident.service';
import { sendSuccess } from '../../utils/response';
import { IResident } from '../../models/resident.model';

/**
 * Field-level privacy: strips contact details (email, phone) from resident
 * records based on the requesting user's role.
 *
 * Rules:
 *  - SOCIETY_ADMIN:   full access (all fields)
 *  - COMMITTEE_MEMBER: full access (needs contact info for committee work)
 *  - SECURITY:        no email or phone (only verifies who lives where)
 *  - RESIDENT:        full access to OWN record (matched by userId),
 *                     no email/phone on OTHER residents' records
 *
 * Internal fields (userId, isDeleted, deletedAt, __v) are always stripped.
 */
const sanitizeResident = (resident: IResident, role: string, requestingUserId?: string): any => {
  const obj = resident.toObject({ getters: true });

  // Always strip internal fields
  delete obj.userId;
  delete obj.isDeleted;
  delete obj.deletedAt;
  delete obj.__v;

  const canSeeContact =
    role === 'SOCIETY_ADMIN' ||
    role === 'COMMITTEE_MEMBER' ||
    (role === 'RESIDENT' &&
      resident.userId != null &&
      resident.userId.toString() === requestingUserId);

  if (!canSeeContact) {
    delete obj.email;
    delete obj.phone;
  }

  return obj;
};

const sanitizeResidents = (residents: IResident[], role: string, requestingUserId?: string): any[] =>
  residents.map((r) => sanitizeResident(r, role, requestingUserId));

export class ResidentController {
  getResidents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { residents, meta } = await residentService.getResidents(req.query as any);
      const sanitized = sanitizeResidents(residents, req.user!.role, req.user!._id.toString());
      sendSuccess(res, { residents: sanitized }, 200, 'Residents retrieved successfully', meta);
    } catch (error) {
      next(error);
    }
  };

  getResidentById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const resident = await residentService.getResidentById(req.params.id);
      const sanitized = sanitizeResident(resident, req.user!.role, req.user!._id.toString());
      sendSuccess(res, { resident: sanitized }, 200, 'Resident details retrieved');
    } catch (error) {
      next(error);
    }
  };

  getResidentsByFlat = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const residents = await residentService.getResidentsByFlat(req.params.flatId);
      const sanitized = sanitizeResidents(residents, req.user!.role, req.user!._id.toString());
      sendSuccess(res, { residents: sanitized }, 200, 'Flat residents retrieved');
    } catch (error) {
      next(error);
    }
  };

  createResident = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const resident = await residentService.createResident(req.body);
      const sanitized = sanitizeResident(resident, req.user!.role, req.user!._id.toString());
      sendSuccess(res, { resident: sanitized }, 201, 'Resident registered successfully');
    } catch (error) {
      next(error);
    }
  };

  updateResident = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const resident = await residentService.updateResident(req.params.id, req.body);
      const sanitized = sanitizeResident(resident, req.user!.role, req.user!._id.toString());
      sendSuccess(res, { resident: sanitized }, 200, 'Resident updated successfully');
    } catch (error) {
      next(error);
    }
  };

  moveOut = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const resident = await residentService.moveOut(req.params.id, req.body);
      const sanitized = sanitizeResident(resident, req.user!.role, req.user!._id.toString());
      sendSuccess(res, { resident: sanitized }, 200, 'Resident moved out successfully');
    } catch (error) {
      next(error);
    }
  };

  reassign = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const resident = await residentService.reassign(req.params.id, req.body);
      const sanitized = sanitizeResident(resident, req.user!.role, req.user!._id.toString());
      sendSuccess(res, { resident: sanitized }, 200, 'Resident reassigned to new flat successfully');
    } catch (error) {
      next(error);
    }
  };

  deleteResident = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await residentService.deleteResident(req.params.id);
      sendSuccess(res, null, 200, 'Resident record archived successfully');
    } catch (error) {
      next(error);
    }
  };
}

export const residentController = new ResidentController();
