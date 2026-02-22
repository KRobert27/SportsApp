import { IsOptional, IsString, IsNotEmpty } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Fullname cannot be empty' })
  fullname?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Country cannot be empty' })
  country?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'City cannot be empty' })
  city?: string;
}
