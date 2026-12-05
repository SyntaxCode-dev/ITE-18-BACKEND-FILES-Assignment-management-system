
import {
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateRubricCategoryDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  categoryName: string;
}
