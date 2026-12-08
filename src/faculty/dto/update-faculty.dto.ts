
import {
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class UpdateFacultyDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;
}
