import { ApiPropertyOptional } from '@nestjs/swagger';

import {
  IsOptional,
  IsString,
  IsNotEmpty,
  MaxLength,
  IsNumber,
  Min,
  Max,
} from 'class-validator';

export class UpdateCourseOutcomeDto {
  @ApiPropertyOptional({
    example: 'CO2',
    description: 'Updated Course Outcome code. Maximum of 10 characters.',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  coCode?: string;

  @ApiPropertyOptional({
    example: 'Apply programming concepts to develop simple applications.',
    description: 'Updated description of the Course Outcome.',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  description?: string;

  @ApiPropertyOptional({
    example: 85,
    description: 'Updated required attainment percentage (0–100). Maximum of 2 decimal places.',
    minimum: 0,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  requiredAttainmentPercentage?: number;
}