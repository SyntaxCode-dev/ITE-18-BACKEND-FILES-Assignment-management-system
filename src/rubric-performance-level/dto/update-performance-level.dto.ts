import { PartialType } from '@nestjs/mapped-types';
import { CreatePerformanceLevelDto } from './create-performance-level.dto.js';

export class UpdatePerformanceLevelDto extends PartialType(
  CreatePerformanceLevelDto,
) {}