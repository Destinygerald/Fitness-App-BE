import { Expose, Type } from 'class-transformer';
import { IsArray, IsBoolean, IsNumber, IsString } from 'class-validator';

export class GymResponseDto {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  description: string;

  @Expose()
  address: string;

  @Expose()
  city: string;

  @Expose()
  country: string;

  @Expose()
  @IsNumber({ maxDecimalPlaces: 4 })
  latitude: number;

  @Expose()
  @IsNumber({ maxDecimalPlaces: 4 })
  longitude: number;

  @Expose()
  ownerId: string;

  @Expose()
  @IsArray()
  @IsString({ each: true })
  media: string[];

  @Expose()
  @IsBoolean()
  verified: boolean;

  @Expose()
  @IsNumber({ maxDecimalPlaces: 1 })
  rating: number;
}

export class GymArrayResponseDto {
  @Type(() => GymResponseDto)
  @Expose()
  response: GymResponseDto[];
}
