
import {
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

export class RubricScoreInputDto {
  @IsInt()
  @Min(1)
  rubricId: number;

  @IsNumber()
  @Min(0)
  pointsAwarded: number;
}

export class CreateGradingDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => RubricScoreInputDto)
  scores: RubricScoreInputDto[];

  @IsOptional()
  @IsString()
  remarks?: string;

  @IsOptional()
  @IsString()
  feedback?: string;
}
