
import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
  MinLength,
  MaxLength,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({
    example: 'Juan Dela Cruz',
    description: 'Full name of the student.',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiProperty({
    example: 'juan@gmail.com',
    description: 'Student email address. Must be a valid email.',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'Juan12345',
    description: 'Student password. Must contain at least 8 characters.',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({
    example: 1,
    description: 'ID of the department selected by the student.',
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  departmentId: number;
}
