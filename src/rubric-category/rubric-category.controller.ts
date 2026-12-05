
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

import { RubricCategoryService } from './rubric-category.service.js';

import { CreateRubricCategoryDto } from './dto/create-rubric-category.dto.js';
import { UpdateRubricCategoryDto } from './dto/update-rubric-category.dto.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    email: string;
    role: string;
  };
}

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class RubricCategoryController {
  constructor(
    private readonly rubricCategoryService: RubricCategoryService,
  ) {}

  // FACULTY: Create category
  @Post('assignments/:assignmentId/rubric-categories')
  @Roles('Faculty')
    create(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Body() dto: CreateRubricCategoryDto,
    ) {
    return this.rubricCategoryService.create(
        req.user.userId,
        assignmentId,
        dto,
    );
    }


  // FACULTY AND STUDENT: View all categories
  @Get('assignments/:assignmentId/rubric-categories')
  @Roles('Faculty', 'Student')
  findAll(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
  ) {
    if (req.user.role === 'Faculty') {
      return this.rubricCategoryService.findAllForFaculty(
        req.user.userId,
        assignmentId,
      );
    }

    return this.rubricCategoryService.findAllForStudent(
      req.user.userId,
      assignmentId,
    );
  }

  
  // FACULTY AND STUDENT: View one category
  @Get('assignments/:assignmentId/rubric-categories/:id')
  @Roles('Faculty', 'Student')
  findOne(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    if (req.user.role === 'Faculty') {
      return this.rubricCategoryService.findOneForFaculty(
        req.user.userId,
        assignmentId,
        id,
      );
    }

    return this.rubricCategoryService.findOneForStudent(
      req.user.userId,
      assignmentId,
      id,
    );
  }

  // FACULTY: Update category
  @Patch('assignments/:assignmentId/rubric-categories/:id')
  @Roles('Faculty')
  update(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRubricCategoryDto,
  ) {
    return this.rubricCategoryService.update(
      req.user.userId,
      assignmentId,
      id,
      dto,
    );
  }

  // FACULTY: Delete category
  @Delete('assignments/:assignmentId/rubric-categories/:id')
  @Roles('Faculty')
  remove(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.rubricCategoryService.remove(
      req.user.userId,
      assignmentId,
      id,
    );
  }
}