
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';

import type { Request } from 'express';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

import { RubricPerformanceLevelService } from './rubric-performance-level.service.js';

import { CreatePerformanceLevelDto } from './dto/create-performance-level.dto.js';
import { UpdatePerformanceLevelDto } from './dto/update-performance-level.dto.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    email: string;
    role: string;
  };
}

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class RubricPerformanceLevelController {
  constructor(
    private readonly performanceLevelService: RubricPerformanceLevelService,
  ) {}

  // Create default performance levels
  @Post(
    'assignments/:assignmentId/rubric-categories/:categoryId/rubrics/:rubricId/performance-levels/defaults',
  )
  @Roles('Faculty')
  createDefaults(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Param('rubricId', ParseIntPipe) rubricId: number,
  ) {
    return this.performanceLevelService.createDefaults(
      req.user.userId,
      assignmentId,
      categoryId,
      rubricId,
    );
  }

  // Create a custom performance level
  @Post(
    'assignments/:assignmentId/rubric-categories/:categoryId/rubrics/:rubricId/performance-levels',
  )
  @Roles('Faculty')
  create(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Param('rubricId', ParseIntPipe) rubricId: number,
    @Body() dto: CreatePerformanceLevelDto,
  ) {
    return this.performanceLevelService.create(
      req.user.userId,
      assignmentId,
      categoryId,
      rubricId,
      dto,
    );
  }

  // View all performance levels
  @Get(
    'assignments/:assignmentId/rubric-categories/:categoryId/rubrics/:rubricId/performance-levels',
  )
  @Roles('Faculty', 'Student')
  findAll(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Param('rubricId', ParseIntPipe) rubricId: number,
  ) {
    if (req.user.role === 'Faculty') {
      return this.performanceLevelService.findAllForFaculty(
        req.user.userId,
        assignmentId,
        categoryId,
        rubricId,
      );
    }

    return this.performanceLevelService.findAllForStudent(
      req.user.userId,
      assignmentId,
      categoryId,
      rubricId,
    );
  }

  // View one performance level
  @Get(
    'assignments/:assignmentId/rubric-categories/:categoryId/rubrics/:rubricId/performance-levels/:levelId',
  )
  @Roles('Faculty', 'Student')
  findOne(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Param('rubricId', ParseIntPipe) rubricId: number,
    @Param('levelId', ParseIntPipe) levelId: number,
  ) {
    if (req.user.role === 'Faculty') {
      return this.performanceLevelService.findOneForFaculty(
        req.user.userId,
        assignmentId,
        categoryId,
        rubricId,
        levelId,
      );
    }

    return this.performanceLevelService.findOneForStudent(
      req.user.userId,
      assignmentId,
      categoryId,
      rubricId,
      levelId,
    );
  }

  // Update performance level
  @Patch(
    'assignments/:assignmentId/rubric-categories/:categoryId/rubrics/:rubricId/performance-levels/:levelId',
  )
  @Roles('Faculty')
  update(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Param('rubricId', ParseIntPipe) rubricId: number,
    @Param('levelId', ParseIntPipe) levelId: number,
    @Body() dto: UpdatePerformanceLevelDto,
  ) {
    return this.performanceLevelService.update(
      req.user.userId,
      assignmentId,
      categoryId,
      rubricId,
      levelId,
      dto,
    );
  }

  // Delete performance level
  @Delete(
    'assignments/:assignmentId/rubric-categories/:categoryId/rubrics/:rubricId/performance-levels/:levelId',
  )
  @Roles('Faculty')
  remove(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Param('rubricId', ParseIntPipe) rubricId: number,
    @Param('levelId', ParseIntPipe) levelId: number,
  ) {
    return this.performanceLevelService.remove(
      req.user.userId,
      assignmentId,
      categoryId,
      rubricId,
      levelId,
    );
  }
}
