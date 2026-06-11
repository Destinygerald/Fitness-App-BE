import { PickType } from '@nestjs/mapped-types';
import { RegisterDto } from 'src/modules/auth/dto';

export class UpdateUserDto extends PickType(RegisterDto, [
  'email',
  'firstName',
  'lastName',
]) {}
