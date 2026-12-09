import mongoose from 'mongoose';
import { env } from '../config/env';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { Society } from '../models/society.model';
import { Building } from '../models/building.model';
import { Flat } from '../models/flat.model';
import { Resident } from '../models/resident.model';
import { User } from '../models/user.model';
import { hashPassword } from '../utils/security';

export const seedFullDemoData = async () => {
  try {
    console.log('🌱 Starting Comprehensive Demo Society Seeder...');

    // 1. Seed or Update Society Details
    let society = await Society.findOne();
    if (!society) {
      society = await Society.create({
        name: 'Radhe Windson Residential Society',
        registrationNumber: 'REG/GUJ/AHM/2021/8842',
        address: {
          street: 'Plot No. 42-45, Science City Road, Sola',
          city: 'Ahmedabad',
          state: 'Gujarat',
          postalCode: '380060',
        },
        contactEmail: 'admin@radhewindson.local',
        contactPhone: '+91 79 4900 1200',
        settings: {
          maintenanceDueDay: 10,
          lateFee: 250,
        },
      });
      console.log(`✅ Society created: ${society.name}`);
    } else {
      console.log(`ℹ️ Society already exists: ${society.name}`);
    }

    // 2. Seed Buildings / Wings
    const wingsData = [
      { name: 'Wing A', totalFloors: 10, flatsPerFloor: 4 },
      { name: 'Wing B', totalFloors: 10, flatsPerFloor: 4 },
      { name: 'Wing C', totalFloors: 8, flatsPerFloor: 4 },
      { name: 'Wing D', totalFloors: 8, flatsPerFloor: 4 },
    ];

    const createdBuildings: Record<string, any> = {};

    for (const w of wingsData) {
      let building = await Building.findOne({ societyId: society._id, name: w.name, isDeleted: false });
      if (!building) {
        building = await Building.create({
          societyId: society._id,
          name: w.name,
          totalFloors: w.totalFloors,
        });
        console.log(`✅ Building created: ${w.name} (${w.totalFloors} floors)`);
      } else {
        console.log(`ℹ️ Building exists: ${w.name}`);
      }
      createdBuildings[w.name] = building;
    }

    // 3. Seed Flats
    const createdFlats: Record<string, any> = {};

    for (const w of wingsData) {
      const building = createdBuildings[w.name];
      for (let floor = 1; floor <= w.totalFloors; floor++) {
        for (let unit = 1; unit <= w.flatsPerFloor; unit++) {
          const flatNumber = `${w.name.replace('Wing ', '')}-${floor}${String(unit).padStart(2, '0')}`;
          let flat = await Flat.findOne({ buildingId: building._id, flatNumber, isDeleted: false });
          
          if (!flat) {
            // Assign varied occupancy
            let occupancyStatus: 'VACANT' | 'OCCUPIED' | 'TENANTED' = 'OCCUPIED';
            if (floor === w.totalFloors && unit >= 3) {
              occupancyStatus = 'VACANT';
            } else if (unit === 2 || unit === 4) {
              occupancyStatus = (floor % 2 === 0) ? 'TENANTED' : 'OCCUPIED';
            } else if (floor === 7 && unit === 1) {
              occupancyStatus = 'VACANT';
            }

            flat = await Flat.create({
              buildingId: building._id,
              flatNumber,
              floor,
              occupancyStatus,
            });
          }
          createdFlats[flatNumber] = flat;
        }
      }
    }
    console.log(`✅ Total ${Object.keys(createdFlats).length} flats verified/seeded across all wings.`);

    // 4. Seed User Accounts for All 4 Roles
    const residentFlat = createdFlats['A-402'] || Object.values(createdFlats)[0];

    const userAccounts = [
      {
        fullName: env.INITIAL_ADMIN_NAME || 'Radhe Windson Administrator',
        email: (env.INITIAL_ADMIN_EMAIL || 'admin@radhewindson.local').toLowerCase().trim(),
        password: env.INITIAL_ADMIN_PASSWORD || 'Admin@RadheWindson2026!',
        role: 'SOCIETY_ADMIN' as const,
      },
      {
        fullName: 'Rajesh Patel (Treasurer)',
        email: 'committee@radhewindson.local',
        password: 'Committee@RadheWindson2026!',
        role: 'COMMITTEE_MEMBER' as const,
      },
      {
        fullName: 'Main Gate Security Desk',
        email: 'security@radhewindson.local',
        password: 'Security@RadheWindson2026!',
        role: 'SECURITY' as const,
      },
      {
        fullName: 'Vikram Mehta (Resident)',
        email: 'resident@radhewindson.local',
        password: 'Resident@RadheWindson2026!',
        role: 'RESIDENT' as const,
        flatId: residentFlat?._id,
      },
    ];

    const createdUsers: Record<string, any> = {};
    for (const acc of userAccounts) {
      let user = await User.findOne({ email: acc.email });
      if (!user) {
        const passwordHash = await hashPassword(acc.password);
        user = await User.create({
          fullName: acc.fullName,
          email: acc.email,
          passwordHash,
          role: acc.role,
          status: 'ACTIVE',
          tokenVersion: 0,
          flatId: acc.flatId,
        });
        console.log(`✅ Provisioned User [${acc.role}]: ${acc.email}`);
      } else {
        console.log(`ℹ️ User already exists [${acc.role}]: ${acc.email}`);
      }
      createdUsers[acc.role] = user;
    }

    // 5. Seed Realistic Residents
    const sampleResidents = [
      // Wing A
      { name: 'Rajesh Patel', flat: 'A-101', cat: 'OWNER', phone: '+91 98250 11001', email: 'rajesh.patel@example.com', date: '2022-01-15' },
      { name: 'Ananya Patel', flat: 'A-101', cat: 'FAMILY_MEMBER', phone: '+91 98250 11002', email: 'ananya.p@example.com', rel: 'Spouse', date: '2022-01-15' },
      { name: 'Rohan Patel', flat: 'A-101', cat: 'FAMILY_MEMBER', phone: '+91 98250 11003', email: 'rohan.p@example.com', rel: 'Son', date: '2022-01-15' },
      { name: 'Mahesh Desai', flat: 'A-102', cat: 'OWNER', phone: '+91 98250 22001', email: 'mahesh.desai@example.com', date: '2022-03-10' },
      { name: 'Bhavna Desai', flat: 'A-102', cat: 'FAMILY_MEMBER', phone: '+91 98250 22002', email: 'bhavna.d@example.com', rel: 'Spouse', date: '2022-03-10' },
      { name: 'Kunal Parikh', flat: 'A-103', cat: 'TENANT', phone: '+91 98250 33001', email: 'kunal.p@example.com', date: '2023-06-01' },
      { name: 'Hema Iyer', flat: 'A-201', cat: 'OWNER', phone: '+91 98250 44001', email: 'hema.iyer@example.com', date: '2022-02-01' },
      { name: 'S. Ramanathan', flat: 'A-201', cat: 'FAMILY_MEMBER', phone: '+91 98250 44002', email: 'ramanathan@example.com', rel: 'Spouse', date: '2022-02-01' },
      { name: 'Priya Patel', flat: 'A-202', cat: 'TENANT', phone: '+91 98250 55001', email: 'priya.patel@example.com', date: '2023-04-15' },
      { name: 'Ramesh Joshi', flat: 'A-302', cat: 'OWNER', phone: '+91 98250 66001', email: 'ramesh.joshi@example.com', date: '2022-05-20' },
      { name: 'Vikram Mehta', flat: 'A-402', cat: 'OWNER', phone: '+91 98250 77001', email: 'resident@radhewindson.local', date: '2022-08-10', userId: createdUsers['RESIDENT']?._id },
      { name: 'Neha Mehta', flat: 'A-402', cat: 'FAMILY_MEMBER', phone: '+91 98250 77002', email: 'neha.mehta@example.com', rel: 'Spouse', date: '2022-08-10' },
      { name: 'Aditya Mehta', flat: 'A-402', cat: 'FAMILY_MEMBER', phone: '+91 98250 77003', email: 'aditya.m@example.com', rel: 'Son', date: '2022-08-10' },
      { name: 'Gautam Singhal', flat: 'A-501', cat: 'OWNER', phone: '+91 98250 88001', email: 'gautam.s@example.com', date: '2022-04-01' },
      { name: 'Pooja Singhal', flat: 'A-501', cat: 'FAMILY_MEMBER', phone: '+91 98250 88002', email: 'pooja.s@example.com', rel: 'Spouse', date: '2022-04-01' },

      // Wing B
      { name: 'Sunita Sharma', flat: 'B-101', cat: 'OWNER', phone: '+91 98251 11001', email: 'sunita.sharma@example.com', date: '2022-01-20' },
      { name: 'Ajay Sharma', flat: 'B-101', cat: 'FAMILY_MEMBER', phone: '+91 98251 11002', email: 'ajay.sharma@example.com', rel: 'Son', date: '2022-01-20' },
      { name: 'Arvind Nair', flat: 'B-102', cat: 'TENANT', phone: '+91 98251 22001', email: 'arvind.nair@example.com', date: '2023-01-10' },
      { name: 'Malini Nair', flat: 'B-102', cat: 'FAMILY_MEMBER', phone: '+91 98251 22002', email: 'malini.n@example.com', rel: 'Spouse', date: '2023-01-10' },
      { name: 'Nikhil Desai', flat: 'B-201', cat: 'OWNER', phone: '+91 98251 33001', email: 'nikhil.desai@example.com', date: '2022-06-15' },
      { name: 'Chitra Desai', flat: 'B-201', cat: 'FAMILY_MEMBER', phone: '+91 98251 33002', email: 'chitra.d@example.com', rel: 'Spouse', date: '2022-06-15' },
      { name: 'Leela Krishnamurthy', flat: 'B-301', cat: 'OWNER', phone: '+91 98251 44001', email: 'leela.k@example.com', date: '2022-09-05' },
      { name: 'Sanjay Trivedi', flat: 'B-401', cat: 'OWNER', phone: '+91 98251 55001', email: 'sanjay.t@example.com', date: '2022-07-22' },
      { name: 'Meera Trivedi', flat: 'B-401', cat: 'FAMILY_MEMBER', phone: '+91 98251 55002', email: 'meera.t@example.com', rel: 'Spouse', date: '2022-07-22' },
      { name: 'Harish Bhatt', flat: 'B-502', cat: 'TENANT', phone: '+91 98251 66001', email: 'harish.b@example.com', date: '2023-09-01' },

      // Wing C
      { name: 'Kavita Sharma', flat: 'C-101', cat: 'OWNER', phone: '+91 98252 11001', email: 'kavita.s@example.com', date: '2022-03-01' },
      { name: 'Mukesh Pandya', flat: 'C-102', cat: 'OWNER', phone: '+91 98252 22001', email: 'mukesh.p@example.com', date: '2022-04-12' },
      { name: 'Varsha Pandya', flat: 'C-102', cat: 'FAMILY_MEMBER', phone: '+91 98252 22002', email: 'varsha.p@example.com', rel: 'Spouse', date: '2022-04-12' },
      { name: 'Tarun Vora', flat: 'C-201', cat: 'TENANT', phone: '+91 98252 33001', email: 'tarun.v@example.com', date: '2023-05-15' },
      { name: 'Deepak Merchant', flat: 'C-301', cat: 'OWNER', phone: '+91 98252 44001', email: 'deepak.m@example.com', date: '2022-11-20' },
      { name: 'Seema Merchant', flat: 'C-301', cat: 'FAMILY_MEMBER', phone: '+91 98252 44002', email: 'seema.m@example.com', rel: 'Spouse', date: '2022-11-20' },
      { name: 'Arun Chopra', flat: 'C-302', cat: 'OWNER', phone: '+91 98252 55001', email: 'arun.chopra@example.com', date: '2022-10-05' },

      // Wing D
      { name: 'Dhiren Shah', flat: 'D-101', cat: 'OWNER', phone: '+91 98253 11001', email: 'dhiren.shah@example.com', date: '2022-02-18' },
      { name: 'Geeta Shah', flat: 'D-101', cat: 'FAMILY_MEMBER', phone: '+91 98253 11002', email: 'geeta.s@example.com', rel: 'Spouse', date: '2022-02-18' },
      { name: 'Rajan Mehta', flat: 'D-401', cat: 'OWNER', phone: '+91 98253 22001', email: 'rajan.mehta@example.com', date: '2022-06-25' },
      { name: 'Smita Mehta', flat: 'D-401', cat: 'FAMILY_MEMBER', phone: '+91 98253 22002', email: 'smita.m@example.com', rel: 'Spouse', date: '2022-06-25' },
      { name: 'Prashant Dave', flat: 'D-201', cat: 'TENANT', phone: '+91 98253 33001', email: 'prashant.d@example.com', date: '2023-08-01' },
      { name: 'Nisha Dave', flat: 'D-201', cat: 'FAMILY_MEMBER', phone: '+91 98253 33002', email: 'nisha.d@example.com', rel: 'Spouse', date: '2023-08-01' },
      { name: 'Karthik Pillai', flat: 'D-301', cat: 'OWNER', phone: '+91 98253 44001', email: 'karthik.p@example.com', date: '2022-12-01' },
    ];

    let residentCount = 0;
    for (const res of sampleResidents) {
      const flat = createdFlats[res.flat];
      if (!flat) continue;

      const existing = await Resident.findOne({
        flatId: flat._id,
        fullNameLower: res.name.trim().toLowerCase(),
        isDeleted: false,
      });

      if (!existing) {
        await Resident.create({
          fullName: res.name,
          email: res.email,
          phone: res.phone,
          flatId: flat._id,
          residentCategory: res.cat as any,
          isOccupant: true,
          relationshipToPrimaryResident: res.rel || null,
          residencyStatus: 'ACTIVE',
          moveInDate: new Date(res.date),
          userId: res.userId || null,
        });
        residentCount++;
      }
    }

    console.log(`✅ Provisioned ${residentCount} realistic residents across all wings.`);
    console.log('🎉 Comprehensive demonstration society database seeded successfully!');
  } catch (error: any) {
    console.error('❌ Seeder encountered error:', error);
    throw error;
  }
};

// If run directly via CLI
if (require.main === module) {
  (async () => {
    try {
      await connectDatabase();
      await seedFullDemoData();
      await disconnectDatabase();
      process.exit(0);
    } catch (err) {
      console.error(err);
      process.exit(1);
    }
  })();
}
