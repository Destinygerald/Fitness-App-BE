/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { createGymDto } from './dto';
import { PrismaClientKnownRequestError } from 'generated/prisma/runtime/library';

@Injectable()
export class GymsService {
  constructor(private db: PrismaService) {}

  async findAll(limit: number = 12, index: number = 0) {
    const startSkip = index > 0 ? (index - 1) * limit : 0;

    const gyms = await this.db.gym.findMany({
      skip: startSkip,
      take: limit,
      orderBy: {
        id: 'desc',
      },
    });

    return gyms as unknown[];
  }

  async findOne(id: string) {
    const result = await this.db.gym.findUnique({
      where: {
        id,
      },
    });

    if (!result) throw new NotFoundException();

    return result as unknown;
  }

  findInArea() {}

  async getMembership(userId: string, gymId: string) {
    const gymExist = await this.db.gym.findUnique({
      where: {
        id: gymId,
      },
    });

    if (!gymExist) throw new NotFoundException();

    const membership = await this.db.gymMembership.create({
      data: {
        gymId: gymId,
        userId: userId,
      },
    });

    return membership as unknown;
  }

  async getGymsUserIsPartOf(userId: string) {
    const gyms = await this.db.gymMembership.findMany({
      where: {
        userId: userId,
        registered: true,
      },
      include: {
        gym: true,
      },
    });

    return gyms as unknown[];
  }

  async createGym(user_id, dto: createGymDto) {
    const { name, description, address, city, country, media } = dto;

    try {
      const newGym = await this.db.gym.create({
        data: {
          name,
          description,
          address,
          city,
          country,
          media,
          ownerId: user_id,
          latitude: 0.0,
          longitude: 0.0,
        },
        select: {
          name: true,
          description: true,
          address: true,
          city: true,
          country: true,
          media: true,
        },
      });

      return newGym as unknown;
    } catch (err) {
      if (err instanceof PrismaClientKnownRequestError) {
        if (err.code === 'P2002') throw new ForbiddenException(err.message);
      }
    }
  }

  async cancelMembership(membershipId: string) {
    const gymMembership = await this.db.gymMembership.update({
      where: {
        id: membershipId,
      },
      data: {
        registered: false,
      },
    });

    if (!gymMembership) throw new NotFoundException();

    return gymMembership as unknown;
  }
}
