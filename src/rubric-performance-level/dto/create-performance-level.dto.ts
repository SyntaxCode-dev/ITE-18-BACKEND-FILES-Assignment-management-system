import {
  IsNumber,
  IsString,
  IsNotEmpty,
  MaxLength,
  Min,
  Max,
} from 'class-validator';

export class CreatePerformanceLevelDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  levelName: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  minimumPercentage: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  maximumPercentage: number;

  @IsString()
  @IsNotEmpty()
  description: string;
}