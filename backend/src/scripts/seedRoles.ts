import { env } from '../config/env';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { User } from '../models/user.model';
import { hashPassword } from '../utils/security';

const seedRoles = async () => {
  try {
    console.log('🌱 Starting Role Provisioning Seeder...');
    await connectDatabase();

    const accounts = [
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
      },
    ];

    for (const acc of accounts) {
      const existing = await User.findOne({ email: acc.email });
      if (existing) {
        console.log(`ℹ️ Account already exists [${acc.role}]: ${acc.email}`);
      } else {
        const passwordHash = await hashPassword(acc.password);
        await User.create({
          fullName: acc.fullName,
          email: acc.email,
          passwordHash,
          role: acc.role,
          status: 'ACTIVE',
          tokenVersion: 0,
        });
        console.log(`✅ Provisioned [${acc.role}]: ${acc.email}`);
      }
    }

    console.log('🎉 All test role accounts provisioned successfully.');
    await disconnectDatabase();
    process.exit(0);
  } catch (error: any) {
    console.error('❌ Failed to provision role accounts:', error.message);
    await disconnectDatabase();
    process.exit(1);
  }
};

seedRoles();
