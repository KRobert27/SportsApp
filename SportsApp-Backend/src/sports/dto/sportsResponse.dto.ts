import { Expose } from 'class-transformer';

export class SportResponseDto {
  @Expose()
  id: number;

  @Expose()
  name: string;
}

export class SportVariantResponseDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  totalPlayers: number;
}
