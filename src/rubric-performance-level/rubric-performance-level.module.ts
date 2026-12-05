
import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module.js';

import { RubricPerformanceLevelController } from './rubric-performance-level.controller.js';
import { RubricPerformanceLevelService } from './rubric-performance-level.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [RubricPerformanceLevelController],
  providers: [RubricPerformanceLevelService],
})
export class RubricPerformanceLevelModule {}
