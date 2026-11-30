import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateFacultyDto {
  @IsEmail()
  @MaxLength(255)
  email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(100)
  password: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @IsInt()
  @Min(1)
  departmentId: number;
}