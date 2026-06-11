import { Injectable } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from '../prisma/prisma.service';
import { PrismaClientKnownRequestError } from 'generated/prisma/runtime/library';

@Injectable()
export class UsersService {
  constructor(private db: PrismaService) {}

  async findOne(id: string) {
    const user = await this.db.user.findUnique({
      where: {
        id: id,
      },

      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
      },
    });

    return user as unknown;
  }

  async update(id: string, dto: UpdateUserDto) {
    try {
      const user = await this.db.user.update({
        where: {
          id: id,
        },
        data: {
          email: dto.email,
          firstName: dto.firstName,
          lastName: dto.lastName,
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
        },
      });

      return user as unknown as Record<string, string>;
    } catch (err) {
      if (err instanceof PrismaClientKnownRequestError) {
        if (err.code === 'P2025') {
          throw new Error("User doesn't exist");
        }
      }
    }
  }
}
