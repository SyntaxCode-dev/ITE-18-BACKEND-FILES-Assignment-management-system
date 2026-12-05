import {
  IsString,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';

export class EnrollCourseDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  code: string;
}