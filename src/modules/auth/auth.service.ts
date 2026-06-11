import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as argon from 'argon2';
import { PrismaClientKnownRequestError } from 'generated/prisma/runtime/library';
import { JwtService } from '@nestjs/jwt';
// import { ConfigService } from '@nestjs/config';
import { LoginDto, RegisterDto } from './dto';
import { NotFoundError } from 'rxjs';
import * as Crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private db: PrismaService,
    private jwt: JwtService,
    // private config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const hash = await argon.hash(dto.password);

    try {
      const user = await this.db.user.create({
        data: {
          firstName: dto.firstName,
          lastName: dto.lastName,
          email: dto.email,
          hash,
        },
        select: {
          id: true,
          email: true,
          createdAt: true,
          role: true,
          firstName: true,
        },
      });

      const accessToken = await this.signToken(
        user.id,
        user.email,
        user.role as string,
      );

      await this.db.refreshToken.create({
        data: {
          userId: user.id,
          refreshToken: accessToken.refreshToken,
        },
      });

      return { ...user, ...accessToken };
    } catch (err) {
      console.error('REGISTER ERROR:', err);

      if (err instanceof PrismaClientKnownRequestError) {
        if (err.code === 'P2002') {
          throw new ForbiddenException('Credentials taken');
        }
      }

      throw err;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.db.user.findUnique({
      where: { email: dto.email },
      select: {
        id: true,
        hash: true,
        email: true,
        createdAt: true,
        role: true,
        firstName: true,
      },
    });

    if (!user) throw new ForbiddenException('Credentials Incorrect');

    const pwMatches = await argon.verify(user.hash, dto.password);

    if (!pwMatches) throw new ForbiddenException('Credentials Incorrect');

    delete (user as Record<string, string | number | Date | boolean>).hash;

    const token = await this.signToken(
      user.id,
      user.email,
      user.role as string,
    );

    await this.updateRTHash(user.id, token.refreshToken);

    return { ...token, ...user };
  }

  async signToken(
    userId: string,
    email: string,
    role: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync({ sub: userId, email, role }, { expiresIn: '15m' }),
      this.jwt.signAsync({ sub: userId, email, role }, { expiresIn: '7d' }),
    ]);

    // const refreshToken = await argon.hash(_refreshToken)

    return { accessToken, refreshToken };
  }

  async updateRTHash(userId: string, refreshToken: string | null) {
    let hash: string = '';

    if (refreshToken) {
      hash = await argon.hash(refreshToken);
    }
    // Save the Refresh Token
    await this.db.refreshToken.upsert({
      where: {
        userId: userId,
      },
      update: {
        refreshToken: hash,
      },
      create: {
        userId: userId,
        refreshToken: '',
      },
    });
  }

  async createOtpCode(userId: string) {
    const min = Math.pow(10, 5);
    const max = Math.pow(10, 6) - 1;

    const otp = Crypto.randomInt(min, max).toString();

    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    await this.db.otpToken.create({
      data: {
        userId,
        otp,
      },
    });

    return otp;
  }

  async verifyOtpCode(userId: string, otp: string) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const otp_exists = await this.db.otpToken.findFirst({
      where: {
        userId,
        otp,
      },
    });

    if (!otp_exists) throw new ForbiddenException('Credentials Incorrect');

    const originalTime = otp_exists.createdAt.getTime();

    const tenMinutesLater = new Date(originalTime + 10 * 1000 * 60);

    const currentTime = new Date();

    if (tenMinutesLater < currentTime)
      throw new BadRequestException('OTP Expired');

    const newUserStatus = await this.db.user.update({
      where: {
        id: userId,
      },
      data: {
        verified: true,
      },
      select: {
        id: true,
        email: true,
        createdAt: true,
        role: true,
        verified: true,
      },
    });

    return newUserStatus;
  }

  async refreshTokens(userId: string, rt: string) {
    const token = await this.db.refreshToken.findFirst({
      where: {
        refreshToken: rt,
      },
    });

    if (!token || !token.refreshToken || token.userId !== userId)
      throw new ForbiddenException('Access Denied');

    const rtMatches = await argon.verify(token.refreshToken, rt);
    if (!rtMatches) throw new ForbiddenException('Access Denied');

    const user = await this.db.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) throw new NotFoundError("User doesn't exist");

    const tokens = await this.signToken(
      userId,
      user.email,
      user.role as string,
    );

    await this.updateRTHash(userId, tokens.refreshToken);
    return tokens;
  }

  async logout(userId: string) {
    await this.updateRTHash(userId, null);
  }

  // async googleLogin () {}
}
