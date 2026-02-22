import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { SportsService } from './sports.service';
import {
  SportResponseDto,
  SportVariantResponseDto,
} from './dto/sportsResponse.dto';
import { plainToInstance } from 'class-transformer';

@Controller('sports')
export class SportsController {
  constructor(private readonly sportsService: SportsService) {}

  @Get()
  async getAllSports(): Promise<SportResponseDto[]> {
    const sports = await this.sportsService.getAllSports();

    return plainToInstance(SportResponseDto, sports, {
      excludeExtraneousValues: true,
    });
  }

  @Get(':sportId/variants')
  async getVariantsBySport(
    @Param('sportId', ParseIntPipe) sportId: number,
  ): Promise<SportVariantResponseDto[]> {
    const sportVariants =
      await this.sportsService.getVariantsBySportId(sportId);

    return plainToInstance(SportVariantResponseDto, sportVariants, {
      excludeExtraneousValues: true,
    });
  }
}
