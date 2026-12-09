
import {
  IsInt,
  IsNotEmpty,
  IsString,
  IsOptional,
  IsDateString,
  IsNumber,
  Min,
  Max,
  MaxLength,
} from 'class-validator';

import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

export class CreateAssignmentDto {
  @ApiProperty({
    example: 2,
    description: 'ID of the course where the assignment will be created.',
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  courseId: number;

  @ApiProperty({
    example: 'Database Design Activity',
    description: 'Title of the assignment.',
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @ApiPropertyOptional({
    example: 'Create an ERD for a library management system.',
    description: 'Optional instructions or description of the assignment.',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: '2026-12-20T23:59:00+08:00',
    description: 'Assignment deadline in ISO 8601 date-time format.',
    format: 'date-time',
  })
  @IsDateString()
  dueDate: string;

  @ApiProperty({
    example: 30,
    description: 'Percentage weight of this assignment in the course.',
    minimum: 0,
    maximum: 100,
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  courseWeightPercentage: number;
}
