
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

import { RubricService } from './rubric.service.js';
import { CreateRubricDto } from './dto/create-rubric.dto.js';
import { UpdateRubricDto } from './dto/update-rubric.dto.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    email: string;
    role: string;
  };
}

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class RubricController {
  constructor(private readonly rubricService: RubricService) {}

  // Create a rubric
  @Post(
    'assignments/:assignmentId/rubric-categories/:categoryId/rubrics',
  )
  @Roles('Faculty')
  create(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Body() dto: CreateRubricDto,
  ) {
    return this.rubricService.create(
      req.user.userId,
      assignmentId,
      categoryId,
      dto,
    );
  }

  // View all rubrics in a category
  @Get(
    'assignments/:assignmentId/rubric-categories/:categoryId/rubrics',
  )
  @Roles('Faculty', 'Student')
  findAll(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('categoryId', ParseIntPipe) categoryId: number,
  ) {
    if (req.user.role === 'Faculty') {
      return this.rubricService.findAllForFaculty(
        req.user.userId,
        assignmentId,
        categoryId,
      );
    }

    return this.rubricService.findAllForStudent(
      req.user.userId,
      assignmentId,
      categoryId,
    );
  }

  // View one rubric
  @Get(
    'assignments/:assignmentId/rubric-categories/:categoryId/rubrics/:id',
  )
  @Roles('Faculty', 'Student')
  findOne(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    if (req.user.role === 'Faculty') {
      return this.rubricService.findOneForFaculty(
        req.user.userId,
        assignmentId,
        categoryId,
        id,
      );
    }

    return this.rubricService.findOneForStudent(
      req.user.userId,
      assignmentId,
      categoryId,
      id,
    );
  }

  // Update a rubric
  @Patch(
    'assignments/:assignmentId/rubric-categories/:categoryId/rubrics/:id',
  )
  @Roles('Faculty')
  update(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRubricDto,
  ) {
    return this.rubricService.update(
      req.user.userId,
      assignmentId,
      categoryId,
      id,
      dto,
    );
  }

  // Delete a rubric
  @Delete(
    'assignments/:assignmentId/rubric-categories/:categoryId/rubrics/:id',
  )
  @Roles('Faculty')
  remove(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.rubricService.remove(
      req.user.userId,
      assignmentId,
      categoryId,
      id,
    );
  }
}
