import {
  Controller,
  Post,
  Patch,
  Get,
  Param,
  ParseIntPipe,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { GradingService } from './grading.service.js';
import { CreateGradingDto } from './dto/create-grading.dto.js';
import { UpdateGradingDto } from './dto/update-grading.dto.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class GradingController {
  constructor(private readonly gradingService: GradingService) {}

  @Post(
    'assignments/:assignmentId/submissions/:submissionId/grade',
  )
  @Roles('Faculty')
  create(
    @Req() req: Request & { user: { userId: number } },
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('submissionId', ParseIntPipe) submissionId: number,
    @Body() dto: CreateGradingDto,
  ) {
    return this.gradingService.create(
      req.user.userId,
      assignmentId,
      submissionId,
      dto,
    );
  }

  @Patch(
    'assignments/:assignmentId/submissions/:submissionId/grade',
  )
  @Roles('Faculty')
  update(
    @Req() req: Request & { user: { userId: number } },
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('submissionId', ParseIntPipe) submissionId: number,
    @Body() dto: UpdateGradingDto,
  ) {
    return this.gradingService.update(
      req.user.userId,
      assignmentId,
      submissionId,
      dto,
    );
  }

  @Get(
    'assignments/:assignmentId/submissions/:submissionId/grade',
  )
  @Roles('Faculty', 'Student')
  findGrade(
    @Req() req: Request & { user: { userId: number } },
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('submissionId', ParseIntPipe) submissionId: number,
  ) {
    return this.gradingService.findGrade(
      req.user.userId,
      assignmentId,
      submissionId,
    );
  }

  @Get('assignments/:assignmentId/grades')
  @Roles('Faculty')
  findAssignmentGrades(
    @Req() req: Request & { user: { userId: number } },
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
  ) {
    return this.gradingService.findAssignmentGrades(
      req.user.userId,
      assignmentId,
    );
  }

  @Get('grades/my')
  @Roles('Student')
  findMyGrades(@Req() req: Request & { user: { userId: number } }) {
    return this.gradingService.findMyGrades(req.user.userId);
  }
}