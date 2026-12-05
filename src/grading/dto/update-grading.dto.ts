
import { PartialType } from '@nestjs/mapped-types';
import { CreateGradingDto } from './create-grading.dto.js';

export class UpdateGradingDto extends PartialType(CreateGradingDto) {}
