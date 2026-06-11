import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { InstructorService } from './instructor.service';
import { CreateInstructorDto } from './dto/create-instructor.dto';
import { UpdateInstructorDto } from './dto/update-instructor.dto';
import { AtGuard } from '../auth/guards';
import { Request } from 'express';

@UseGuards(AtGuard)
@Controller('instructor')
export class InstructorController {
  constructor(private readonly instructorService: InstructorService) {}

  @Post()
  create(
    @Req() req: Request,
    @Body() createInstructorDto: CreateInstructorDto,
  ) {
    const user = req['user'];

    if (!user) return;

    const user_id = user['sub'] as string;

    return this.instructorService.create(user_id, createInstructorDto);
  }

  @Get()
  findAll() {
    return this.instructorService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.instructorService.findOne(id);
  }

  @Patch(':id')
  update(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() updateInstructorDto: UpdateInstructorDto,
  ) {
    const user = req['user'];

    if (!user) return;

    const user_id = user['sub'] as string;

    return this.instructorService.update(user_id, id, updateInstructorDto);
  }

  @Delete(':id')
  remove(@Req() req: Request, @Param('id') id: string) {
    const user = req['user'];

    if (!user) return;

    const user_id = user['sub'] as string;

    return this.instructorService.remove(id, user_id);
  }
}
