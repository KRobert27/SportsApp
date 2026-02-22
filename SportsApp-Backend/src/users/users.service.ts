/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateUserDto } from './dto/createUser.dto';
import { Users } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { UpdateUserDto } from './dto/updateUser.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async createUser(createUserDto: CreateUserDto): Promise<Users> {
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    return this.prisma.users.create({
      data: {
        username: createUserDto.username,
        email: createUserDto.email,
        password: hashedPassword,
        fullname: createUserDto.fullname,
        birthDate: new Date(createUserDto.birthDate),
        country: createUserDto.country,
        city: createUserDto.city,
      },
    });
  }

  async findAll(): Promise<Users[]> {
    return this.prisma.users.findMany();
  }

  async findByUsername(username: string) {
    const user = await this.prisma.users.findUnique({
      where: { username },
      include: {
        reviewsReceived: true,
      },
    });

    if (!user) return null;

    const { reviewsReceived, ...rest } = user;

    const ratingSum = reviewsReceived.reduce((acc, r) => acc + r.rating, 0);
    const averageRating = reviewsReceived.length
      ? ratingSum / reviewsReceived.length
      : 0;

    return {
      ...rest,
      averageRating,
      reviewCount: reviewsReceived.length,
    };
  }

  async findByUsernameOrEmail(usernameOrEmail: string) {
    return this.prisma.users.findFirst({
      where: {
        OR: [{ username: usernameOrEmail }, { email: usernameOrEmail }],
      },
    });
  }

  async checkUserExists(
    username: string,
    email: string,
  ): Promise<{ usernameExists: boolean; emailExists: boolean }> {
    const existingUser = await this.prisma.users.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
    });

    return {
      usernameExists: existingUser ? existingUser.username === username : false,
      emailExists: existingUser ? existingUser.email === email : false,
    };
  }

  async updateAvatarFilename(userId: number, filename: string) {
    return this.prisma.users.update({
      where: { id: userId },
      data: { avatarFilename: filename },
    });
  }

  async updateUserProfile(userId: number, data: UpdateUserDto) {
    return this.prisma.users.update({
      where: { id: userId },
      data,
    });
  }

  async findById(userId: number) {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      include: {
        reviewsReceived: true,
      },
    });

    if (!user) return null;

    const { reviewsReceived, ...rest } = user;

    const ratingSum = reviewsReceived.reduce((acc, r) => acc + r.rating, 0);
    const averageRating = reviewsReceived.length
      ? ratingSum / reviewsReceived.length
      : 0;

    return {
      ...rest,
      averageRating,
      reviewCount: reviewsReceived.length,
    };
  }
}
