
import {
  IsString,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class EnrollCourseDto {
  @ApiProperty({
    description: 'Unique course code used to enroll in a course.',
    example: 'CRS-8FAD4013',
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  code: string;
}
