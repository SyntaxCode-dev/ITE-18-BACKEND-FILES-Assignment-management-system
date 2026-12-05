
import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module.js';

import { RubricController } from './rubric.controller.js';
import { RubricService } from './rubric.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [RubricController],
  providers: [RubricService],
})
export class RubricModule {}
