import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../../app';
import { User } from '../../models/user.model';
import { Society } from '../../models/society.model';
import { Building } from '../../models/building.model';
import { Flat } from '../../models/flat.model';
import { Resident } from '../../models/resident.model';
import { hashPassword } from '../../utils/security';

describe('Phase 4: Resident & Household Management Tests', () => {
  let mongoServer: MongoMemoryServer;
  let app: ReturnType<typeof createApp>;
  let adminCookie: string[];
  let residentCookie: string[];
  let securityCookie: string[];
  let committeeCookie: string[];
  let residentUserId: string;

  // Shared test data IDs (recreated in beforeEach)
  let wingAId: string;
  let wingBId: string;
  let flatA101Id: string;
  let flatA102Id: string;
  let flatB201Id: string;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());

    app = createApp();

    // Hash all passwords in parallel to reduce beforeAll execution time
    const [adminPasswordHash, residentPasswordHash, securityPasswordHash, committeePasswordHash] =
      await Promise.all([
        hashPassword('AdminPass@2026!'),
        hashPassword('ResidentPass@2026!'),
        hashPassword('SecurityPass@2026!'),
        hashPassword('CommitteePass@2026!'),
      ]);

    // Create all users in parallel
    await Promise.all([
      User.create({
        fullName: 'Secretary Admin',
        email: 'admin@windson.org',
        passwordHash: adminPasswordHash,
        role: 'SOCIETY_ADMIN',
        status: 'ACTIVE',
        tokenVersion: 0,
      }),
      User.create({
        fullName: 'Resident User',
        email: 'resident@windson.org',
        passwordHash: residentPasswordHash,
        role: 'RESIDENT',
        status: 'ACTIVE',
        tokenVersion: 0,
      }),
      User.create({
        fullName: 'Gate Guard',
        email: 'security@windson.org',
        passwordHash: securityPasswordHash,
        role: 'SECURITY',
        status: 'ACTIVE',
        tokenVersion: 0,
      }),
      User.create({
        fullName: 'Committee Member',
        email: 'committee@windson.org',
        passwordHash: committeePasswordHash,
        role: 'COMMITTEE_MEMBER',
        status: 'ACTIVE',
        tokenVersion: 0,
      }),
    ]);

    // Log in all users in parallel
    const [adminLoginRes, residentLoginRes, securityLoginRes, committeeLoginRes] = await Promise.all([
      request(app).post('/api/v1/auth/login').send({ email: 'admin@windson.org', password: 'AdminPass@2026!' }),
      request(app).post('/api/v1/auth/login').send({ email: 'resident@windson.org', password: 'ResidentPass@2026!' }),
      request(app).post('/api/v1/auth/login').send({ email: 'security@windson.org', password: 'SecurityPass@2026!' }),
      request(app).post('/api/v1/auth/login').send({ email: 'committee@windson.org', password: 'CommitteePass@2026!' }),
    ]);

    adminCookie = adminLoginRes.headers['set-cookie'];
    residentCookie = residentLoginRes.headers['set-cookie'];
    securityCookie = securityLoginRes.headers['set-cookie'];
    committeeCookie = committeeLoginRes.headers['set-cookie'];
    residentUserId = (await User.findOne({ email: 'resident@windson.org' }))!._id.toString();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await Resident.deleteMany({});
    await Flat.deleteMany({});
    await Building.deleteMany({});
    await Society.deleteMany({});

    // Create buildings and flats fresh for each test
    const b1 = await request(app)
      .post('/api/v1/buildings')
      .set('Cookie', adminCookie)
      .send({ name: 'Wing A', totalFloors: 10 });
    wingAId = b1.body.data.building._id;

    const b2 = await request(app)
      .post('/api/v1/buildings')
      .set('Cookie', adminCookie)
      .send({ name: 'Wing B', totalFloors: 10 });
    wingBId = b2.body.data.building._id;

    const f1 = await request(app)
      .post('/api/v1/flats')
      .set('Cookie', adminCookie)
      .send({ buildingId: wingAId, flatNumber: 'A-101', floor: 1 });
    flatA101Id = f1.body.data.flat._id;

    const f2 = await request(app)
      .post('/api/v1/flats')
      .set('Cookie', adminCookie)
      .send({ buildingId: wingAId, flatNumber: 'A-102', floor: 1 });
    flatA102Id = f2.body.data.flat._id;

    const f3 = await request(app)
      .post('/api/v1/flats')
      .set('Cookie', adminCookie)
      .send({ buildingId: wingBId, flatNumber: 'B-201', floor: 2 });
    flatB201Id = f3.body.data.flat._id;
  });

  /* -------------------------------------------------------------
   * 1. Resident Creation and Retrieval
   * ------------------------------------------------------------- */
  describe('Resident Creation and Retrieval', () => {
    it('POST /api/v1/residents should create a valid resident linked to a flat', async () => {
      const res = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({
          fullName: 'Rajesh Patel',
          flatId: flatA101Id,
          residentCategory: 'OWNER',
          isOccupant: true,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.resident.fullName).toBe('Rajesh Patel');
      expect(res.body.data.resident.residentCategory).toBe('OWNER');
      expect(res.body.data.resident.residencyStatus).toBe('ACTIVE');
      expect(res.body.data.resident.isOccupant).toBe(true);
    });

    it('POST /api/v1/residents with missing name should fail with 400', async () => {
      const res = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ flatId: flatA101Id, residentCategory: 'OWNER' });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('POST /api/v1/residents with invalid email should fail with 400', async () => {
      const res = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({
          fullName: 'Test Person',
          email: 'not-an-email',
          flatId: flatA101Id,
          residentCategory: 'OWNER',
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('POST /api/v1/residents with nonexistent flat should fail with 404', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Ghost', flatId: fakeId, residentCategory: 'TENANT' });

      expect(res.status).toBe(404);
    });

    it('POST /api/v1/residents without session should return 401', async () => {
      const res = await request(app)
        .post('/api/v1/residents')
        .send({ fullName: 'No Auth', flatId: flatA101Id, residentCategory: 'OWNER' });

      expect(res.status).toBe(401);
    });

    it('POST /api/v1/residents by RESIDENT should return 403', async () => {
      const res = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', residentCookie)
        .send({ fullName: 'Resident Creating', flatId: flatA101Id, residentCategory: 'OWNER' });

      expect(res.status).toBe(403);
    });

    it('GET /api/v1/residents without session should return 401', async () => {
      const res = await request(app).get('/api/v1/residents');
      expect(res.status).toBe(401);
    });

    it('GET /api/v1/residents should return paginated results with meta', async () => {
      // Create 3 residents
      for (let i = 1; i <= 3; i++) {
        await request(app)
          .post('/api/v1/residents')
          .set('Cookie', adminCookie)
          .send({ fullName: `Person ${i}`, flatId: flatA101Id, residentCategory: 'FAMILY_MEMBER' });
      }

      const res = await request(app)
        .get('/api/v1/residents?page=1&limit=2')
        .set('Cookie', adminCookie);

      expect(res.status).toBe(200);
      expect(res.body.data.residents.length).toBe(2);
      expect(res.body.meta.total).toBe(3);
      expect(res.body.meta.totalPages).toBe(2);
    });

    it('GET /api/v1/residents should support filtering by category and residencyStatus', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Owner One', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Tenant One', flatId: flatA102Id, residentCategory: 'TENANT', isOccupant: true });

      const ownerRes = await request(app)
        .get('/api/v1/residents?category=OWNER')
        .set('Cookie', adminCookie);

      expect(ownerRes.status).toBe(200);
      expect(ownerRes.body.data.residents.length).toBe(1);
      expect(ownerRes.body.data.residents[0].residentCategory).toBe('OWNER');

      const activeRes = await request(app)
        .get('/api/v1/residents?residencyStatus=ACTIVE')
        .set('Cookie', adminCookie);

      expect(activeRes.status).toBe(200);
      expect(activeRes.body.data.residents.length).toBe(2);
    });

    it('GET /api/v1/residents/:id should return resident details with populated flat', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Detail Person', flatId: flatA101Id, residentCategory: 'OWNER' });

      const res = await request(app)
        .get(`/api/v1/residents/${createRes.body.data.resident._id}`)
        .set('Cookie', adminCookie);

      expect(res.status).toBe(200);
      expect(res.body.data.resident.fullName).toBe('Detail Person');
      // Flat should be populated with building info
      const flat = res.body.data.resident.flatId;
      expect(typeof flat).toBe('object');
      expect(flat.flatNumber).toBe('A-101');
    });

    it('GET /api/v1/residents should not expose userId or isDeleted internal fields', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Privacy Check', flatId: flatA101Id, residentCategory: 'OWNER' });

      const res = await request(app)
        .get('/api/v1/residents')
        .set('Cookie', adminCookie);

      expect(res.status).toBe(200);
      // userId should be null or undefined, never a populated user object with secrets
      const r = res.body.data.residents[0];
      expect(r.userId).toBeFalsy(); // null or undefined — no populated user document
    });

    it('GET /api/v1/flats/:flatId/residents should return residents for a specific flat', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Flat Resident', flatId: flatA101Id, residentCategory: 'OWNER' });

      const res = await request(app)
        .get(`/api/v1/flats/${flatA101Id}/residents`)
        .set('Cookie', adminCookie);

      expect(res.status).toBe(200);
      expect(res.body.data.residents.length).toBe(1);
      expect(res.body.data.residents[0].fullName).toBe('Flat Resident');
    });
  });

  /* -------------------------------------------------------------
   * 2. Household Rules and Occupancy Synchronization
   * ------------------------------------------------------------- */
  describe('Household Rules and Occupancy Synchronization', () => {
    it('should allow multiple residents in the same flat', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Head of Family', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      const familyRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({
          fullName: 'Spouse Patel',
          flatId: flatA101Id,
          residentCategory: 'FAMILY_MEMBER',
          isOccupant: true,
          relationshipToPrimaryResident: 'Spouse',
        });

      expect(familyRes.status).toBe(201);

      const flatResidents = await request(app)
        .get(`/api/v1/flats/${flatA101Id}/residents`)
        .set('Cookie', adminCookie);

      expect(flatResidents.body.data.residents.length).toBe(2);
    });

    it('owner who is NOT an occupant should not mark flat as OCCUPIED', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Absentee Owner', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: false });

      const flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);

      expect(flatRes.body.data.flat.occupancyStatus).toBe('VACANT');
    });

    it('active tenant occupant should set flat to TENANTED', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Tenant Sharma', flatId: flatA101Id, residentCategory: 'TENANT', isOccupant: true });

      const flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);

      expect(flatRes.body.data.flat.occupancyStatus).toBe('TENANTED');
    });

    it('active non-tenant occupant should set flat to OCCUPIED', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Owner Occupant', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      const flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);

      expect(flatRes.body.data.flat.occupancyStatus).toBe('OCCUPIED');
    });

    it('moving out the last occupant should set flat to VACANT', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Solo Owner', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      // Verify flat is OCCUPIED
      let flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('OCCUPIED');

      // Move out
      await request(app)
        .post(`/api/v1/residents/${createRes.body.data.resident._id}/move-out`)
        .set('Cookie', adminCookie);

      // Flat should now be VACANT
      flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('VACANT');
    });

    it('moving out one of multiple occupants should NOT mark flat VACANT', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Owner One', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      const createRes2 = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Family Two', flatId: flatA101Id, residentCategory: 'FAMILY_MEMBER', isOccupant: true });

      // Move out the family member
      await request(app)
        .post(`/api/v1/residents/${createRes2.body.data.resident._id}/move-out`)
        .set('Cookie', adminCookie);

      // Flat should still be OCCUPIED (owner still there)
      const flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('OCCUPIED');
    });

    it('inactive residents should be excluded from current-occupant queries but retained historically', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Former Tenant', flatId: flatA101Id, residentCategory: 'TENANT', isOccupant: true });

      // Move out
      await request(app)
        .post(`/api/v1/residents/${createRes.body.data.resident._id}/move-out`)
        .set('Cookie', adminCookie);

      // Query active residents only
      const activeRes = await request(app)
        .get('/api/v1/residents?residencyStatus=ACTIVE&flatId=' + flatA101Id)
        .set('Cookie', adminCookie);

      expect(activeRes.body.data.residents.length).toBe(0);

      // Query all residents (including inactive)
      const allRes = await request(app)
        .get('/api/v1/flats/' + flatA101Id + '/residents')
        .set('Cookie', adminCookie);

      expect(allRes.body.data.residents.length).toBe(1);
      expect(allRes.body.data.residents[0].residencyStatus).toBe('INACTIVE');
      expect(allRes.body.data.residents[0].moveOutDate).not.toBeNull();
    });

    it('duplicate active resident in same flat should return 409', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Duplicate Name', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      const dupRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'duplicate name', flatId: flatA101Id, residentCategory: 'FAMILY_MEMBER' });

      expect(dupRes.status).toBe(409);
      expect(dupRes.body.error.code).toBe('CONFLICT');
    });

    it('same person name can exist in different flats (compound index allows cross-flat duplicates)', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Multi Flat', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      const resB = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Multi Flat', flatId: flatA102Id, residentCategory: 'OWNER', isOccupant: true });

      expect(resB.status).toBe(201);
      expect(resB.body.data.resident.flatId.flatNumber).toBe('A-102');
    });
  });

  /* -------------------------------------------------------------
   * 3. Reassignment and History Preservation
   * ------------------------------------------------------------- */
  describe('Reassignment and History Preservation', () => {
    it('POST /residents/:id/reassign should move resident to new flat and preserve history', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Mover Singh', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      const residentId = createRes.body.data.resident._id;

      // Reassign to Wing B flat
      const reassignRes = await request(app)
        .post(`/api/v1/residents/${residentId}/reassign`)
        .set('Cookie', adminCookie)
        .send({ newFlatId: flatB201Id });

      expect(reassignRes.status).toBe(200);
      expect(reassignRes.body.data.resident.flatId.flatNumber).toBe('B-201');
      expect(reassignRes.body.data.resident.residencyStatus).toBe('ACTIVE');

      // Old flat should be VACANT (no more occupants)
      const oldFlatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);
      expect(oldFlatRes.body.data.flat.occupancyStatus).toBe('VACANT');

      // New flat should be OCCUPIED (owner is occupant)
      const newFlatRes = await request(app)
        .get(`/api/v1/flats/${flatB201Id}`)
        .set('Cookie', adminCookie);
      expect(newFlatRes.body.data.flat.occupancyStatus).toBe('OCCUPIED');

      // Old flat should retain the historical (inactive) resident record
      const oldFlatResidents = await request(app)
        .get(`/api/v1/flats/${flatA101Id}/residents`)
        .set('Cookie', adminCookie);

      expect(oldFlatResidents.body.data.residents.length).toBe(1);
      expect(oldFlatResidents.body.data.residents[0].residencyStatus).toBe('INACTIVE');
      expect(oldFlatResidents.body.data.residents[0].moveOutDate).not.toBeNull();
    });

    it('reassign to same flat should return 400', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Same Flat Test', flatId: flatA101Id, residentCategory: 'OWNER' });

      const res = await request(app)
        .post(`/api/v1/residents/${createRes.body.data.resident._id}/reassign`)
        .set('Cookie', adminCookie)
        .send({ newFlatId: flatA101Id });

      expect(res.status).toBe(400);
    });

    it('reassign by RESIDENT should return 403', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Unauthorized Reassign', flatId: flatA101Id, residentCategory: 'OWNER' });

      const res = await request(app)
        .post(`/api/v1/residents/${createRes.body.data.resident._id}/reassign`)
        .set('Cookie', residentCookie)
        .send({ newFlatId: flatB201Id });

      expect(res.status).toBe(403);
    });
  });

  /* -------------------------------------------------------------
   * 4. Update and Move-Out Authorization
   * ------------------------------------------------------------- */
  describe('Update and Move-Out Authorization', () => {
    it('PATCH /api/v1/residents/:id by RESIDENT should return 403', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Patch Test', flatId: flatA101Id, residentCategory: 'OWNER' });

      const res = await request(app)
        .patch(`/api/v1/residents/${createRes.body.data.resident._id}`)
        .set('Cookie', residentCookie)
        .send({ phone: '9999999999' });

      expect(res.status).toBe(403);
    });

    it('PATCH /api/v1/residents/:id should update allow-listed fields', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Update Me', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: false });

      const res = await request(app)
        .patch(`/api/v1/residents/${createRes.body.data.resident._id}`)
        .set('Cookie', adminCookie)
        .send({ phone: '9876543210', email: 'updated@test.com', isOccupant: true });

      expect(res.status).toBe(200);
      expect(res.body.data.resident.phone).toBe('9876543210');
      expect(res.body.data.resident.email).toBe('updated@test.com');
      expect(res.body.data.resident.isOccupant).toBe(true);

      // Occupancy should now be OCCUPIED (owner became occupant)
      const flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('OCCUPIED');
    });

    it('PATCH /api/v1/residents/:id should not allow userId mass-assignment', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Injection Test', flatId: flatA101Id, residentCategory: 'OWNER' });

      // Attempt to set userId via PATCH (should be ignored by schema allow-list)
      const res = await request(app)
        .patch(`/api/v1/residents/${createRes.body.data.resident._id}`)
        .set('Cookie', adminCookie)
        .send({ userId: new mongoose.Types.ObjectId().toString(), fullName: 'Updated Name' });

      expect(res.status).toBe(200);
      // userId should remain null (not injected from body)
      expect(res.body.data.resident.userId).toBeFalsy();
    });

    it('POST /residents/:id/move-out on already inactive resident should return 400', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Double Moveout', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      // First move-out
      await request(app)
        .post(`/api/v1/residents/${createRes.body.data.resident._id}/move-out`)
        .set('Cookie', adminCookie);

      // Second move-out attempt
      const res = await request(app)
        .post(`/api/v1/residents/${createRes.body.data.resident._id}/move-out`)
        .set('Cookie', adminCookie);

      expect(res.status).toBe(400);
    });

    it('DELETE /api/v1/residents/:id should soft-delete and sync flat occupancy', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Delete Me', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      // Flat should be OCCUPIED
      let flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('OCCUPIED');

      // Delete the resident
      await request(app)
        .delete(`/api/v1/residents/${createRes.body.data.resident._id}`)
        .set('Cookie', adminCookie);

      // Flat should be VACANT
      flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('VACANT');

      // Resident should not appear in directory
      const dirRes = await request(app)
        .get('/api/v1/residents')
        .set('Cookie', adminCookie);
      expect(dirRes.body.data.residents.length).toBe(0);
    });

    it('GET /api/v1/residents/:id with nonexistent ID should return 404', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/v1/residents/${fakeId}`)
        .set('Cookie', adminCookie);

      expect(res.status).toBe(404);
    });
  });

  /* -------------------------------------------------------------
   * 5. Occupancy Edge Cases
   * ------------------------------------------------------------- */
  describe('Occupancy Edge Cases', () => {
    it('mix of tenant and owner occupants should set flat to TENANTED', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Owner Lives Too', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Tenant Lives Here', flatId: flatA101Id, residentCategory: 'TENANT', isOccupant: true });

      const flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);

      expect(flatRes.body.data.flat.occupancyStatus).toBe('TENANTED');
    });

    it('changing resident from occupant to non-occupant should update flat to VACANT if last occupant', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Flip Occupant', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      // Flat should be OCCUPIED
      let flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('OCCUPIED');

      // Change isOccupant to false
      await request(app)
        .patch(`/api/v1/residents/${createRes.body.data.resident._id}`)
        .set('Cookie', adminCookie)
        .send({ isOccupant: false });

      // Flat should now be VACANT
      flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('VACANT');
    });
  });

  /* -------------------------------------------------------------
   * 6. Field-Level Privacy (Phase 4.1)
   * ------------------------------------------------------------- */
  describe('Field-Level Privacy by Role', () => {
    it('SOCIETY_ADMIN should see full contact details (email and phone)', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({
          fullName: 'Admin View',
          email: 'adminview@test.com',
          phone: '1111111111',
          flatId: flatA101Id,
          residentCategory: 'OWNER',
          isOccupant: true,
        });

      const res = await request(app)
        .get('/api/v1/residents')
        .set('Cookie', adminCookie);

      const r = res.body.data.residents.find((x: any) => x.fullName === 'Admin View');
      expect(r.email).toBe('adminview@test.com');
      expect(r.phone).toBe('1111111111');
    });

    it('COMMITTEE_MEMBER should see contact details (email and phone)', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({
          fullName: 'Committee View',
          email: 'committee@test.com',
          phone: '2222222222',
          flatId: flatA101Id,
          residentCategory: 'OWNER',
          isOccupant: true,
        });

      const res = await request(app)
        .get('/api/v1/residents')
        .set('Cookie', committeeCookie);

      const r = res.body.data.residents.find((x: any) => x.fullName === 'Committee View');
      expect(r.email).toBe('committee@test.com');
      expect(r.phone).toBe('2222222222');
    });

    it('SECURITY should NOT see email or phone of residents', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({
          fullName: 'Security Check',
          email: 'security@test.com',
          phone: '3333333333',
          flatId: flatA101Id,
          residentCategory: 'OWNER',
          isOccupant: true,
        });

      const res = await request(app)
        .get('/api/v1/residents')
        .set('Cookie', securityCookie);

      expect(res.status).toBe(200);
      const r = res.body.data.residents.find((x: any) => x.fullName === 'Security Check');
      expect(r).toBeDefined();
      expect(r.email).toBeUndefined();
      expect(r.phone).toBeUndefined();
    });

    it('RESIDENT should NOT see other residents email or phone', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({
          fullName: 'Other Resident',
          email: 'other@test.com',
          phone: '4444444444',
          flatId: flatA101Id,
          residentCategory: 'OWNER',
          isOccupant: true,
        });

      const res = await request(app)
        .get('/api/v1/residents')
        .set('Cookie', residentCookie);

      expect(res.status).toBe(200);
      const r = res.body.data.residents.find((x: any) => x.fullName === 'Other Resident');
      expect(r).toBeDefined();
      expect(r.email).toBeUndefined();
      expect(r.phone).toBeUndefined();
    });

    it('RESIDENT should see their own record with email and phone when linked via userId', async () => {
      // Create a resident record linked to the resident user's account
      await Resident.create({
        fullName: 'Linked Resident',
        email: 'linked@test.com',
        phone: '5555555555',
        flatId: new mongoose.Types.ObjectId(flatA101Id),
        residentCategory: 'OWNER',
        isOccupant: true,
        residencyStatus: 'ACTIVE',
        userId: new mongoose.Types.ObjectId(residentUserId),
      });

      const res = await request(app)
        .get('/api/v1/residents')
        .set('Cookie', residentCookie);

      const ownRecord = res.body.data.residents.find((x: any) => x.fullName === 'Linked Resident');
      expect(ownRecord).toBeDefined();
      expect(ownRecord.email).toBe('linked@test.com');
      expect(ownRecord.phone).toBe('5555555555');
    });

    it('internal fields (userId, isDeleted, deletedAt) should always be stripped from responses', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Internal Check', flatId: flatA101Id, residentCategory: 'OWNER' });

      const res = await request(app)
        .get('/api/v1/residents')
        .set('Cookie', adminCookie);

      const r = res.body.data.residents[0];
      expect(r.userId).toBeUndefined();
      expect(r.isDeleted).toBeUndefined();
      expect(r.deletedAt).toBeUndefined();
    });
  });

  /* -------------------------------------------------------------
   * 7. Concurrent Duplicate Prevention (DB-Level Unique Index)
   * ------------------------------------------------------------- */
  describe('Concurrent Duplicate Prevention (DB-Level)', () => {
    it('DB compound unique index should reject duplicate name within the SAME flat', async () => {
      // Create first resident directly in DB
      await Resident.create({
        fullName: 'DB Duplicate',
        fullNameLower: 'db duplicate',
        flatId: new mongoose.Types.ObjectId(flatA101Id),
        residentCategory: 'OWNER',
        isOccupant: true,
        residencyStatus: 'ACTIVE',
      });

      // Attempt to create a second active resident with the same name in the
      // SAME flat — the compound unique index { flatId, fullNameLower } rejects this
      let error: any = null;
      try {
        await Resident.create({
          fullName: 'DB Duplicate',
          fullNameLower: 'db duplicate',
          flatId: new mongoose.Types.ObjectId(flatA101Id),
          residentCategory: 'TENANT',
          isOccupant: true,
          residencyStatus: 'ACTIVE',
        });
      } catch (err: any) {
        error = err;
      }

      expect(error).not.toBeNull();
      expect(error.name).toBe('MongoServerError');
      expect(error.code).toBe(11000);
    });

    it('DB compound unique index should ALLOW same name in DIFFERENT flats', async () => {
      // Two different people with the same name in different flats — should succeed
      const r1 = await Resident.create({
        fullName: 'Common Name',
        fullNameLower: 'common name',
        flatId: new mongoose.Types.ObjectId(flatA101Id),
        residentCategory: 'OWNER',
        isOccupant: true,
        residencyStatus: 'ACTIVE',
      });

      const r2 = await Resident.create({
        fullName: 'Common Name',
        fullNameLower: 'common name',
        flatId: new mongoose.Types.ObjectId(flatB201Id),
        residentCategory: 'TENANT',
        isOccupant: true,
        residencyStatus: 'ACTIVE',
      });

      expect(r1).toBeDefined();
      expect(r2).toBeDefined();
      expect(r1.flatId.toString()).not.toBe(r2.flatId.toString());
    });

    it('DB unique index should NOT block inactive (moved-out) residents with same name', async () => {
      // Create first active resident
      await Resident.create({
        fullName: 'Rejoin Test',
        fullNameLower: 'rejoin test',
        flatId: new mongoose.Types.ObjectId(flatA101Id),
        residentCategory: 'OWNER',
        isOccupant: true,
        residencyStatus: 'ACTIVE',
      });

      // Create an inactive resident with the same name — should succeed
      // because the partialFilterExpression only applies to ACTIVE records
      const inactive = await Resident.create({
        fullName: 'Rejoin Test',
        fullNameLower: 'rejoin test',
        flatId: new mongoose.Types.ObjectId(flatA102Id),
        residentCategory: 'TENANT',
        isOccupant: false,
        residencyStatus: 'INACTIVE',
      });

      expect(inactive).toBeDefined();
      expect(inactive.residencyStatus).toBe('INACTIVE');
    });

    it('API should return 409 when DB index catches a concurrent duplicate', async () => {
      // Pre-insert a resident directly in the DB (simulating a concurrent request
      // that already created the record before the API's service-level check ran)
      await Resident.create({
        fullName: 'Race Condition',
        fullNameLower: 'race condition',
        flatId: new mongoose.Types.ObjectId(flatA101Id),
        residentCategory: 'OWNER',
        isOccupant: true,
        residencyStatus: 'ACTIVE',
      });

      // Now the API's service-level check should catch this and return 409
      const res = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Race Condition', flatId: flatA101Id, residentCategory: 'TENANT' });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('CONFLICT');
    });
  });

  /* -------------------------------------------------------------
   * 8. Concurrent Move-Out and Reassignment
   * ------------------------------------------------------------- */
  describe('Concurrent Move-Out and Reassignment Safety', () => {
    it('second move-out on already-moved-out resident should return 400 (atomic guard)', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Atomic Moveout', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      // First move-out succeeds
      const firstRes = await request(app)
        .post(`/api/v1/residents/${createRes.body.data.resident._id}/move-out`)
        .set('Cookie', adminCookie);
      expect(firstRes.status).toBe(200);

      // Second move-out must fail (atomic conditional update found no ACTIVE match)
      const secondRes = await request(app)
        .post(`/api/v1/residents/${createRes.body.data.resident._id}/move-out`)
        .set('Cookie', adminCookie);
      expect(secondRes.status).toBe(400);
    });

    it('second reassignment on already-reassigned resident should return 400 (atomic guard)', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Atomic Reassign', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      // First reassignment succeeds
      const firstRes = await request(app)
        .post(`/api/v1/residents/${createRes.body.data.resident._id}/reassign`)
        .set('Cookie', adminCookie)
        .send({ newFlatId: flatB201Id });
      expect(firstRes.status).toBe(200);

      // Second reassignment on the old (now inactive) record must fail
      const secondRes = await request(app)
        .post(`/api/v1/residents/${createRes.body.data.resident._id}/reassign`)
        .set('Cookie', adminCookie)
        .send({ newFlatId: flatA102Id });
      expect(secondRes.status).toBe(400);
    });

    it('reassignment to flat with other (different-named) active residents should succeed', async () => {
      // Create a resident in the source flat
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Source Person', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      // Create a different-named resident in the target flat
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Target Person', flatId: flatB201Id, residentCategory: 'TENANT', isOccupant: true });

      // Reassign source to target flat — should succeed (different names, no conflict)
      const res = await request(app)
        .post(`/api/v1/residents/${createRes.body.data.resident._id}/reassign`)
        .set('Cookie', adminCookie)
        .send({ newFlatId: flatB201Id });

      expect(res.status).toBe(200);
      expect(res.body.data.resident.flatId.flatNumber).toBe('B-201');
      expect(res.body.data.resident.residencyStatus).toBe('ACTIVE');

      // Original residency should be preserved as INACTIVE
      const originalResident = await request(app)
        .get(`/api/v1/residents/${createRes.body.data.resident._id}`)
        .set('Cookie', adminCookie);
      expect(originalResident.body.data.resident.residencyStatus).toBe('INACTIVE');
    });
  });

  /* -------------------------------------------------------------
   * 9. Mixed Occupancy Transitions (Phase 4.1)
   * ------------------------------------------------------------- */
  describe('Mixed Occupancy Transitions', () => {
    it('tenant moves out while owner stays should transition TENANTED to OCCUPIED', async () => {
      // Owner occupant
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Staying Owner', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      // Tenant occupant
      const tenantRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Leaving Tenant', flatId: flatA101Id, residentCategory: 'TENANT', isOccupant: true });

      // Flat should be TENANTED (tenant takes precedence)
      let flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('TENANTED');

      // Move out the tenant
      await request(app)
        .post(`/api/v1/residents/${tenantRes.body.data.resident._id}/move-out`)
        .set('Cookie', adminCookie);

      // Flat should now be OCCUPIED (owner still there, no more tenants)
      flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('OCCUPIED');
    });

    it('owner moves out while tenant stays should remain TENANTED', async () => {
      // Owner occupant
      const ownerRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Leaving Owner', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      // Tenant occupant
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Staying Tenant', flatId: flatA101Id, residentCategory: 'TENANT', isOccupant: true });

      // Flat should be TENANTED
      let flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('TENANTED');

      // Move out the owner
      await request(app)
        .post(`/api/v1/residents/${ownerRes.body.data.resident._id}/move-out`)
        .set('Cookie', adminCookie);

      // Flat should still be TENANTED (tenant still there)
      flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('TENANTED');
    });

    it('all occupants move out should transition to VACANT', async () => {
      const ownerRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Owner Out', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      const familyRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Family Out', flatId: flatA101Id, residentCategory: 'FAMILY_MEMBER', isOccupant: true });

      // Flat should be OCCUPIED
      let flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('OCCUPIED');

      // Move out both
      await request(app)
        .post(`/api/v1/residents/${ownerRes.body.data.resident._id}/move-out`)
        .set('Cookie', adminCookie);
      await request(app)
        .post(`/api/v1/residents/${familyRes.body.data.resident._id}/move-out`)
        .set('Cookie', adminCookie);

      // Flat should now be VACANT
      flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('VACANT');
    });
  });

  /* -------------------------------------------------------------
   * 10. Name Update Unique Index (Phase 4.1)
   * ------------------------------------------------------------- */
  describe('Name Update Unique Index', () => {
    it('updating name to match another active resident in the SAME flat should return 409', async () => {
      // Create two residents with different names in the SAME flat
      const r1 = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Unique Name A', flatId: flatA101Id, residentCategory: 'OWNER' });

      const r2 = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Unique Name B', flatId: flatA101Id, residentCategory: 'FAMILY_MEMBER' });

      // Try to rename r2 to match r1 (same flat)
      const res = await request(app)
        .patch(`/api/v1/residents/${r2.body.data.resident._id}`)
        .set('Cookie', adminCookie)
        .send({ fullName: 'Unique Name A' });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('CONFLICT');
    });

    it('updating name to match a resident in a DIFFERENT flat should succeed', async () => {
      // Same name in different flats is allowed by the compound index
      const r1 = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Shared Name', flatId: flatA101Id, residentCategory: 'OWNER' });

      const r2 = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Other Name', flatId: flatA102Id, residentCategory: 'OWNER' });

      // Rename r2 to match r1 (different flat) — should succeed
      const res = await request(app)
        .patch(`/api/v1/residents/${r2.body.data.resident._id}`)
        .set('Cookie', adminCookie)
        .send({ fullName: 'Shared Name' });

      expect(res.status).toBe(200);
      expect(res.body.data.resident.fullName).toBe('Shared Name');
    });

    it('updating name to a unique value should succeed', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Original Name', flatId: flatA101Id, residentCategory: 'OWNER' });

      const res = await request(app)
        .patch(`/api/v1/residents/${createRes.body.data.resident._id}`)
        .set('Cookie', adminCookie)
        .send({ fullName: 'Completely New Name' });

      expect(res.status).toBe(200);
      expect(res.body.data.resident.fullName).toBe('Completely New Name');
    });
  });

  /* -------------------------------------------------------------
   * 11. Occupancy Sync Verification (Phase 4.1)
   * ------------------------------------------------------------- */
  describe('Occupancy Sync Verification', () => {
    it('occupancy should be correct after sequential create then move-out on same flat', async () => {
      // Create owner
      const ownerRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Sync Owner', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });
      expect(ownerRes.status).toBe(201);

      let flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('OCCUPIED');

      // Move out
      await request(app)
        .post(`/api/v1/residents/${ownerRes.body.data.resident._id}/move-out`)
        .set('Cookie', adminCookie);

      flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}`)
        .set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('VACANT');
    });

    it('occupancy should be correct after create, reassign, then create replacement', async () => {
      // Create owner in A-101
      const ownerRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Reassign Sync', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      // A-101 should be OCCUPIED
      let flatA = await request(app).get(`/api/v1/flats/${flatA101Id}`).set('Cookie', adminCookie);
      expect(flatA.body.data.flat.occupancyStatus).toBe('OCCUPIED');

      // B-201 should be VACANT
      let flatB = await request(app).get(`/api/v1/flats/${flatB201Id}`).set('Cookie', adminCookie);
      expect(flatB.body.data.flat.occupancyStatus).toBe('VACANT');

      // Reassign to B-201
      await request(app)
        .post(`/api/v1/residents/${ownerRes.body.data.resident._id}/reassign`)
        .set('Cookie', adminCookie)
        .send({ newFlatId: flatB201Id });

      // A-101 should now be VACANT
      flatA = await request(app).get(`/api/v1/flats/${flatA101Id}`).set('Cookie', adminCookie);
      expect(flatA.body.data.flat.occupancyStatus).toBe('VACANT');

      // B-201 should now be OCCUPIED
      flatB = await request(app).get(`/api/v1/flats/${flatB201Id}`).set('Cookie', adminCookie);
      expect(flatB.body.data.flat.occupancyStatus).toBe('OCCUPIED');

      // Create a new resident in A-101
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Replacement Owner', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      // A-101 should be OCCUPIED again
      flatA = await request(app).get(`/api/v1/flats/${flatA101Id}`).set('Cookie', adminCookie);
      expect(flatA.body.data.flat.occupancyStatus).toBe('OCCUPIED');
    });

    it('occupancy should be correct after delete then recreate', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Delete Sync', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      let flatRes = await request(app).get(`/api/v1/flats/${flatA101Id}`).set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('OCCUPIED');

      // Delete (archive) the resident
      await request(app)
        .delete(`/api/v1/residents/${createRes.body.data.resident._id}`)
        .set('Cookie', adminCookie);

      flatRes = await request(app).get(`/api/v1/flats/${flatA101Id}`).set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('VACANT');

      // Recreate
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Delete Sync', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      flatRes = await request(app).get(`/api/v1/flats/${flatA101Id}`).set('Cookie', adminCookie);
      expect(flatRes.body.data.flat.occupancyStatus).toBe('OCCUPIED');
    });
  });

  /* -------------------------------------------------------------
   * 12. Comprehensive Privacy Audit (Phase 4.1)
   * ------------------------------------------------------------- */
  describe('Comprehensive Privacy Audit Across All Endpoints', () => {
    it('SECURITY should not see email/phone on GET /residents (list)', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Audit List', email: 'auditlist@test.com', phone: '9990001111', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      const res = await request(app).get('/api/v1/residents').set('Cookie', securityCookie);
      const r = res.body.data.residents.find((x: any) => x.fullName === 'Audit List');
      expect(r.email).toBeUndefined();
      expect(r.phone).toBeUndefined();
    });

    it('SECURITY should not see email/phone on GET /residents/:id (detail)', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Audit Detail', email: 'auditdetail@test.com', phone: '9990002222', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      const res = await request(app)
        .get(`/api/v1/residents/${createRes.body.data.resident._id}`)
        .set('Cookie', securityCookie);

      expect(res.body.data.resident.email).toBeUndefined();
      expect(res.body.data.resident.phone).toBeUndefined();
    });

    it('SECURITY should not see email/phone on GET /flats/:flatId/residents', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Audit Flat', email: 'auditflat@test.com', phone: '9990003333', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      const res = await request(app)
        .get(`/api/v1/flats/${flatA101Id}/residents`)
        .set('Cookie', securityCookie);

      const r = res.body.data.residents.find((x: any) => x.fullName === 'Audit Flat');
      expect(r.email).toBeUndefined();
      expect(r.phone).toBeUndefined();
    });

    it('RESIDENT (not linked) should not see email/phone on any read endpoint', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Audit Resident', email: 'auditresident@test.com', phone: '9990004444', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      // List
      const listRes = await request(app).get('/api/v1/residents').set('Cookie', residentCookie);
      const listR = listRes.body.data.residents.find((x: any) => x.fullName === 'Audit Resident');
      expect(listR.email).toBeUndefined();
      expect(listR.phone).toBeUndefined();

      // Detail
      const detailRes = await request(app)
        .get(`/api/v1/residents/${createRes.body.data.resident._id}`)
        .set('Cookie', residentCookie);
      expect(detailRes.body.data.resident.email).toBeUndefined();
      expect(detailRes.body.data.resident.phone).toBeUndefined();

      // By flat
      const flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}/residents`)
        .set('Cookie', residentCookie);
      const flatR = flatRes.body.data.residents.find((x: any) => x.fullName === 'Audit Resident');
      expect(flatR.email).toBeUndefined();
      expect(flatR.phone).toBeUndefined();
    });

    it('COMMITTEE_MEMBER should see email/phone on all read endpoints', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Audit Committee', email: 'auditcommittee@test.com', phone: '9990005555', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      // List
      const listRes = await request(app).get('/api/v1/residents').set('Cookie', committeeCookie);
      const listR = listRes.body.data.residents.find((x: any) => x.fullName === 'Audit Committee');
      expect(listR.email).toBe('auditcommittee@test.com');
      expect(listR.phone).toBe('9990005555');

      // Detail
      const detailRes = await request(app)
        .get(`/api/v1/residents/${createRes.body.data.resident._id}`)
        .set('Cookie', committeeCookie);
      expect(detailRes.body.data.resident.email).toBe('auditcommittee@test.com');
      expect(detailRes.body.data.resident.phone).toBe('9990005555');

      // By flat
      const flatRes = await request(app)
        .get(`/api/v1/flats/${flatA101Id}/residents`)
        .set('Cookie', committeeCookie);
      const flatR = flatRes.body.data.residents.find((x: any) => x.fullName === 'Audit Committee');
      expect(flatR.email).toBe('auditcommittee@test.com');
      expect(flatR.phone).toBe('9990005555');
    });

    it('SOCIETY_ADMIN should see email/phone on all read endpoints', async () => {
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Audit Admin', email: 'auditadmin@test.com', phone: '9990006666', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      // List
      const listRes = await request(app).get('/api/v1/residents').set('Cookie', adminCookie);
      const listR = listRes.body.data.residents.find((x: any) => x.fullName === 'Audit Admin');
      expect(listR.email).toBe('auditadmin@test.com');
      expect(listR.phone).toBe('9990006666');

      // Detail
      const detailRes = await request(app)
        .get(`/api/v1/residents/${createRes.body.data.resident._id}`)
        .set('Cookie', adminCookie);
      expect(detailRes.body.data.resident.email).toBe('auditadmin@test.com');
      expect(detailRes.body.data.resident.phone).toBe('9990006666');
    });

    it('write endpoints should strip internal fields (userId, isDeleted, deletedAt, __v) from responses', async () => {
      // Create
      const createRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Write Audit', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });
      expect(createRes.body.data.resident.userId).toBeUndefined();
      expect(createRes.body.data.resident.isDeleted).toBeUndefined();
      expect(createRes.body.data.resident.deletedAt).toBeUndefined();
      expect(createRes.body.data.resident.__v).toBeUndefined();

      // Update
      const updateRes = await request(app)
        .patch(`/api/v1/residents/${createRes.body.data.resident._id}`)
        .set('Cookie', adminCookie)
        .send({ phone: '9990007777' });
      expect(updateRes.body.data.resident.userId).toBeUndefined();
      expect(updateRes.body.data.resident.isDeleted).toBeUndefined();

      // Move-out
      const moveOutRes = await request(app)
        .post(`/api/v1/residents/${createRes.body.data.resident._id}/move-out`)
        .set('Cookie', adminCookie);
      expect(moveOutRes.body.data.resident.userId).toBeUndefined();
      expect(moveOutRes.body.data.resident.isDeleted).toBeUndefined();
    });
  });

  /* -------------------------------------------------------------
   * 13. API-Level Same Name in Different Flats (Phase 4.1)
   * ------------------------------------------------------------- */
  describe('API-Level Same Name in Different Flats', () => {
    it('API should allow creating residents with same name in different flats', async () => {
      // Create "Same Name" in Wing A
      const resA = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Same Name', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });
      expect(resA.status).toBe(201);

      // Create "Same Name" in Wing B (different flat — should succeed)
      const resB = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Same Name', flatId: flatB201Id, residentCategory: 'OWNER', isOccupant: true });
      expect(resB.status).toBe(201);

      // Both should exist
      const dirRes = await request(app)
        .get('/api/v1/residents?residencyStatus=ACTIVE')
        .set('Cookie', adminCookie);
      const sameNameResidents = dirRes.body.data.residents.filter((x: any) => x.fullName === 'Same Name');
      expect(sameNameResidents.length).toBe(2);
    });

    it('API should still reject duplicate name in the SAME flat', async () => {
      await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'Same Flat Dup', flatId: flatA101Id, residentCategory: 'OWNER', isOccupant: true });

      const dupRes = await request(app)
        .post('/api/v1/residents')
        .set('Cookie', adminCookie)
        .send({ fullName: 'same flat dup', flatId: flatA101Id, residentCategory: 'TENANT' });

      expect(dupRes.status).toBe(409);
      expect(dupRes.body.error.code).toBe('CONFLICT');
    });
  });
});
