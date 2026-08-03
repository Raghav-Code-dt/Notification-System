import { PrismaClient } from './generated/client';
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  console.log('Seeding database...');

  // 1. Create a dummy User
  const user = await prisma.user.create({
    data: {
      email: process.env.PERSONAL_EMAIL,
      phoneNumber: process.env.PERSONAL_PHONE_NUMBER,
      fcmToken: 'dummy-fcm-token-123',
      whatsappCloudToken: 'dummy-whatsapp-token',
      notPreferred: { sms: false },
    },
  });

  // 2. Create a dummy Template
  const template1 = await prisma.template.create({
    data: {
      name: 'order.placed',
      subject: 'You order is successfully placed',
      body: 'Your oirder with {{orderID}} is successfully placed',
    },
  });

  const template2 = await prisma.template.create({
    data: {
      name: 'global.annoucement',
      subject: 'Alert Alert Alert',
      body: 'We are pleased to announce that we are also available online from now',
    },
  });

  console.log('Seed completed!');
  console.log('User ID:', user.id);
  console.log('Template1 ID:', template1.id);
  console.log('Template1 ID:', template2.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
