import { Controller, Get, Body, Patch, Req, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { Request } from 'express';
import { AtGuard } from '../auth/guards';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(AtGuard)
  @Get('me')
  findOne(@Req() req: Request) {
    const user = req.user;
    if (!user) return;

    return this.usersService.findOne(user['sub'] as string);
  }

  @UseGuards(AtGuard)
  @Patch('me')
  update(@Req() req: Request, @Body() updateUserDto: UpdateUserDto) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const user = req.user;
    if (!user) return;

    return this.usersService.update(user['sub'] as string, updateUserDto);
  }
}
