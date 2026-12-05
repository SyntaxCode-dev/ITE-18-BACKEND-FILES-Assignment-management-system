
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreatePerformanceLevelDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  levelName: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  minimumPercentage: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  maximumPercentage: number;

  @IsOptional()
  @IsString()
  description: string;
}
