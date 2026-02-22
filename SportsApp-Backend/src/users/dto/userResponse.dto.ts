import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class UserResponseDto {
  @Expose()
  id: number;

  @Expose()
  username: string;

  @Expose()
  email: string;

  @Expose()
  fullname: string;

  @Expose()
  birthDate: Date;

  @Expose()
  country: string;

  @Expose()
  city: string;

  @Expose()
  avatarFilename: string;

  @Expose()
  averageRating: number;

  @Expose()
  reviewCount: number;

  constructor(partial: Partial<UserResponseDto>) {
    Object.assign(this, partial);
  }
}
