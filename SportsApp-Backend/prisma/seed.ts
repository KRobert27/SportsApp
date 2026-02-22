/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const sports = [
    {
      name: 'Basketball',
      variants: ['1v1', '2v2', '3v3', '4v4', '5v5'],
    },
    {
      name: 'Football',
      variants: ['6v6', '11v11'],
    },
    {
      name: 'Tennis',
      variants: ['1v1', '2v2'],
    },
    {
      name: 'Table Tennis',
      variants: ['1v1', '2v2'],
    },
    {
      name: 'Volleyball',
      variants: ['6v6'],
    },
    {
      name: 'Handball',
      variants: ['7v7'],
    },
    {
      name: 'Futsal',
      variants: ['5v5'],
    },
  ];

  for (const sport of sports) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const createdSport = await prisma.sports.create({
      data: {
        name: sport.name,
        variants: {
          create: sport.variants.map((variant) => {
            const [a, b] = variant.split('v').map(Number);
            return {
              name: variant,
              totalPlayers: a + b,
            };
          }),
        },
      },
    });
    console.log(`✅ Added: ${createdSport.name}`);
  }
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
