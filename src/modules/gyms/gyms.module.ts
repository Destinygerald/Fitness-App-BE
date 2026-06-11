import { Module } from '@nestjs/common';
import { GymsController } from './gyms.controller';
import { GymsService } from './gyms.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  controllers: [GymsController],
  providers: [GymsService],
  imports: [PrismaModule],
})
export class GymsModule {}
