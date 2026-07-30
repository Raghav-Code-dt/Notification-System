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
      notPreferred: {},
    },
  });

  // 2. Create a dummy Template
  const template = await prisma.template.create({
    data: {
      name: 'order.placed',
      subject: 'Your Order {{orderID}} is confirmed!',
      body: 'Hi, we have received your order {{orderID}}. Thank you!',
    },
  });

  console.log('Seed completed!');
  console.log('User ID:', user.id);
  console.log('Template ID:', template.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
