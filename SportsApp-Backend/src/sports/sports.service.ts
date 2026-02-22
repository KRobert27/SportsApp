/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import { Injectable } from '@nestjs/common';
import { Sports } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class SportsService {
  constructor(private prisma: PrismaService) {}

  async getAllSports(): Promise<Sports[]> {
    const result = await this.prisma.sports.findMany();
    return result;
  }

  async getVariantsBySportId(sportId: number) {
    const sportVariants = await this.prisma.sportVariants.findMany({
      where: {
        sportId: sportId,
      },
    });
    return sportVariants;
  }
}
