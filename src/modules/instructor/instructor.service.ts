import { Injectable } from '@nestjs/common';
import { CreateInstructorDto } from './dto/create-instructor.dto';
import { UpdateInstructorDto } from './dto/update-instructor.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InstructorService {
  constructor(private db: PrismaService) {}

  async create(userId: string, dto: CreateInstructorDto) {
    const instructorExists = await this.db.instructor.findUnique({
      where: {
        userId: userId,
      },
    });

    if (instructorExists) {
      return { status: 'failed', message: 'User is already an Instructor' };
    }

    const newInstructor = await this.db.instructor.create({
      data: {
        userId,
        gymId: dto.gymId,
        experienceYears: dto.experienceYears,
        hourlyRate: dto.hourlyRate,
        specialties: dto.specialties,
      },
    });

    return newInstructor;
  }

  async findAll(gymId: string = '', limit: number = 12, index: number = 0) {
    const startFrom = index > 0 ? (index - 1) * limit : 0;

    const gymExist = await this.db.gym.findUnique({
      where: {
        id: gymId,
      },
    });

    if (!gymId && !gymExist) {
      const instructors = await this.db.instructor.findMany({
        take: limit,
        skip: startFrom,
      });

      return instructors;
    }

    const gym_instructors = await this.db.instructor.findMany({
      where: {
        gymId,
      },
      take: limit,
      skip: startFrom,
    });

    return gym_instructors;
  }

  async findOne(id: string) {
    const result = await this.db.instructor.findUnique({
      where: {
        id: id,
      },
    });
    return result;
  }

  async update(user_id: string, id: string, dto: UpdateInstructorDto) {
    const updatedInstructor = await this.db.instructor.update({
      where: {
        id,
        userId: user_id,
      },
      data: {
        ...dto,
      },
    });
    return updatedInstructor;
  }

  async remove(id: string, userId: string) {
    await this.db.instructor.delete({
      where: {
        id,
        userId,
      },
    });
    // return `This action removes a #${id} instructor`;
  }
}
