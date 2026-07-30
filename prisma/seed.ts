import { PrismaClient } from './generated/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Create a dummy User
  const user = await prisma.user.create({
    data: {
      email: 'test@dummy.com',
      phoneNumber: '+1234567890',
      fcmToken: 'dummy-fcm-token-123',
      whatsappCloudToken: 'dummy-whatsapp-token',
      // Opted out of SMS, but wants everything else
      notPreferred: { sms: true },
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
