
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDepartmentDto {
  @ApiProperty({
    example: 'College of Computing and Information Sciences',
    description: 'Name of the department.',
    maxLength: 150,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  departmentName: string;

  @ApiPropertyOptional({
    example: 'Department responsible for computing and information technology programs.',
    description: 'Optional description of the department.',
  })
  @IsOptional()
  @IsString()
  description?: string;
}
