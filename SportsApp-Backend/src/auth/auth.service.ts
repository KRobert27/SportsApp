import {
  Injectable,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from 'src/users/dto/createUser.dto';
import { plainToInstance } from 'class-transformer';
import { UserResponseDto } from 'src/users/dto/userResponse.dto';
import { UserLoginDto } from 'src/users/dto/userLogin.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async signup(createUserDto: CreateUserDto) {
    const { usernameExists, emailExists } =
      await this.usersService.checkUserExists(
        createUserDto.username,
        createUserDto.email,
      );

    if (usernameExists) {
      throw new ConflictException('Username already exists');
    }

    if (emailExists) {
      throw new ConflictException('Email already exists');
    }

    const user = await this.usersService.createUser(createUserDto);
    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: true,
    });
  }

  async getAllUsers() {
    const users = await this.usersService.findAll();
    return plainToInstance(UserResponseDto, users, {
      excludeExtraneousValues: true,
    });
  }

  async login(userLoginDto: UserLoginDto) {
    const user = await this.usersService.findByUsernameOrEmail(
      userLoginDto.usernameOrEmail,
    );
    if (!user) {
      throw new NotFoundException('Username/Email or password is incorrect');
    }
    const isPasswordValid = await bcrypt.compare(
      userLoginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException(
        'Username/Email or password is incorrect',
      );
    }

    const tokens = await this.generateTokens(
      user.id,
      user.email,
      user.username,
    );

    await this.saveRefreshToken(user.id, tokens.refresh_token);

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
    };
  }

  private async generateTokens(
    userId: number,
    email: string,
    username: string,
  ): Promise<{ access_token: string; refresh_token: string }> {
    const payload = { sub: userId, email, username };

    const [access_token, refresh_token] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_ACCESS_SECRET!,
        expiresIn: process.env.ACCESS_TOKEN_EXPIRATION!,
      }),
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_REFRESH_SECRET!,
        expiresIn: process.env.REFRESH_TOKEN_EXPIRATION!,
      }),
    ]);
    return { access_token, refresh_token };
  }

  async refreshTokens(userId: number, refreshToken: string) {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
    });

    if (!user || !user.refreshToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const isRefreshTokenValid = await bcrypt.compare(
      refreshToken,
      String(user.refreshToken),
    );

    if (!isRefreshTokenValid) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokens = await this.generateTokens(
      user.id,
      user.email,
      user.username,
    );
    await this.saveRefreshToken(user.id, tokens.refresh_token);
    return {
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    };
  }

  private async saveRefreshToken(userId: number, refreshToken: string) {
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    await this.prisma.users.update({
      where: { id: userId },
      data: { refreshToken: hashedRefreshToken },
    });
  }

  async logout(userId: number) {
    await this.prisma.users.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
  }
}
