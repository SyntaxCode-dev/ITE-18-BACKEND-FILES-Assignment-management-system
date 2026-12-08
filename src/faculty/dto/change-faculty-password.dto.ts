
import {
  IsNotEmpty,
  IsString,
  MinLength,
} from 'class-validator';

export class ChangeFacultyPasswordDto {
  @IsString()
  @IsNotEmpty()
  currentPassword: string;

  @IsString()
  @MinLength(8)
  newPassword: string;

  @IsString()
  @IsNotEmpty()
  confirmPassword: string;
}
