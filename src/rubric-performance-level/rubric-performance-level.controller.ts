import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  ParseIntPipe,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';

import { Request } from 'express';

import { RubricPerformanceLevelService } from './rubric-performance-level.service.js';

import { CreatePerformanceLevelDto } from './dto/create-performance-level.dto.js';
import { UpdatePerformanceLevelDto } from './dto/update-performance-level.dto.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller('courses/:courseId/performance-levels')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RubricPerformanceLevelController {
  constructor(
    private readonly rubricPerformanceLevelService: RubricPerformanceLevelService,
  ) {}

  // Faculty: create default performance levels for their own course.
  @Post('defaults')
  @Roles('Faculty')
  createDefaults(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Req() req: Request & { user: { userId: number } },
  ) {
    return this.rubricPerformanceLevelService.createDefaults(
      courseId,
      req.user.userId,
    );
  }

  // Faculty: create a custom performance level.
  @Post()
  @Roles('Faculty')
  create(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Body() dto: CreatePerformanceLevelDto,
    @Req() req: Request & { user: { userId: number } },
  ) {
    return this.rubricPerformanceLevelService.create(
      courseId,
      dto,
      req.user.userId,
    );
  }

  // Faculty and actively enrolled Students: view all levels.
  @Get()
  @Roles('Faculty', 'Student')
  findAll(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Req()
    req: Request & {
      user: {
        userId: number;
        role: string;
      };
    },
  ) {
    return this.rubricPerformanceLevelService.findAll(
      courseId,
      req.user.userId,
      req.user.role,
    );
  }

  // Faculty and actively enrolled Students: view one level.
  @Get(':levelId')
  @Roles('Faculty', 'Student')
  findOne(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Param('levelId', ParseIntPipe) levelId: number,
    @Req()
    req: Request & {
      user: {
        userId: number;
        role: string;
      };
    },
  ) {
    return this.rubricPerformanceLevelService.findOne(
      courseId,
      levelId,
      req.user.userId,
      req.user.role,
    );
  }

  // Faculty: update a level in their own course.
  @Patch(':levelId')
  @Roles('Faculty')
  update(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Param('levelId', ParseIntPipe) levelId: number,
    @Body() dto: UpdatePerformanceLevelDto,
    @Req() req: Request & { user: { userId: number } },
  ) {
    return this.rubricPerformanceLevelService.update(
      courseId,
      levelId,
      dto,
      req.user.userId,
    );
  }

  // Faculty: delete a level in their own course.
  @Delete(':levelId')
  @Roles('Faculty')
  remove(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Param('levelId', ParseIntPipe) levelId: number,
    @Req() req: Request & { user: { userId: number } },
  ) {
    return this.rubricPerformanceLevelService.remove(
      courseId,
      levelId,
      req.user.userId,
    );
  }
}
