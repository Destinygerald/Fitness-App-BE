import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { GymsService } from './gyms.service';
import { Request } from 'express';
import { plainToInstance } from 'class-transformer';
import { createGymDto, GymResponseDto } from './dto';
import { AtGuard } from '../auth/guards';

@Controller('gyms')
export class GymsController {
  constructor(private readonly gymsService: GymsService) {}

  @Get()
  async findAll(@Req() req: Request): Promise<GymResponseDto[]> {
    const limit = (req.query.limit || 12) as number;
    const start = (req.query.index || 0) as number;

    const result = await this.gymsService.findAll(limit, start);

    return result as GymResponseDto[];
  }

  @Get('/:id')
  async findGym(@Req() req: Request) {
    const id = req.params.id;

    const gym = await this.gymsService.findOne(id);
    return plainToInstance(GymResponseDto, gym, {
      excludeExtraneousValues: true,
    });
  }

  @UseGuards(AtGuard)
  @Get('/my-sub-gyms')
  findSubscribedGyms(@Req() req: Request) {
    const user = req.user;

    if (!user) return;

    const user_id = user['sub'] as string;

    return this.gymsService.getGymsUserIsPartOf(user_id);
  }

  @UseGuards(AtGuard)
  @Post()
  async create(@Req() req: Request, @Body() body: createGymDto) {
    const user = req.user;

    if (!user) throw new UnauthorizedException('Login to Continue');
    const newGym = await this.gymsService.createGym(user['sub'], body);

    return newGym;
  }
}
