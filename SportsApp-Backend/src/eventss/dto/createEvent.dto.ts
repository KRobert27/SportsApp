import {
  IsInt,
  IsString,
  IsDateString,
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
} from 'class-validator';

export class CreateEventDto {
  @IsInt()
  @IsNotEmpty()
  sportVariantId: number;

  @IsDateString()
  @IsNotEmpty()
  eventDate: string;

  @IsNotEmpty()
  startsAt: string;

  @IsNotEmpty()
  endsAt: string;

  @IsLatitude()
  @IsNotEmpty()
  locationLat: number;

  @IsLongitude()
  @IsNotEmpty()
  locationLng: number;

  @IsString()
  @IsNotEmpty()
  address: string;
}
