import { IsArray, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateInstructorDto {
  @IsString()
  @IsNotEmpty()
  gymId: string;

  @IsNumber()
  @IsNotEmpty()
  experienceYears: number;

  @IsNumber()
  @IsNotEmpty()
  hourlyRate: number;

  @IsArray()
  @IsString()
  specialties: string[];
}
