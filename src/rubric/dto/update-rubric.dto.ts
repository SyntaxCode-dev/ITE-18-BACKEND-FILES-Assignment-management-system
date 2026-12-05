
import {
  IsInt,
  IsOptional,
  IsNumber,
  IsString,
  IsNotEmpty,
  MaxLength,
  Min,
  Max,
} from 'class-validator';

export class UpdateRubricDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  courseOutcomeId?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  criterionName?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  maxPoints?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100)
  weightPercentage?: number;
}
