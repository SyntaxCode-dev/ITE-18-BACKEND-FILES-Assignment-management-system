import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
  Max,
} from 'class-validator';

export class CreateCourseOutcomeDto {
  @ApiProperty({
    example: 1,
    description: 'ID of the course associated with this Course Outcome.',
  })
  @IsInt()
  courseId: number;

  @ApiProperty({
    example: 'CO1',
    description: 'Unique Course Outcome code within the course.',
  })
  @IsString()
  @IsNotEmpty()
  coCode: string;

  @ApiProperty({
    example: 'Demonstrate understanding of fundamental programming concepts.',
    description: 'Description of the expected learning outcome.',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    example: 80,
    description: 'Required attainment percentage for this Course Outcome.',
    minimum: 0,
    maximum: 100,
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  requiredAttainmentPercentage: number;
}