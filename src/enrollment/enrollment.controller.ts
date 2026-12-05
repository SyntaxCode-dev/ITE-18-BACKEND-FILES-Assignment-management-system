
import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Req,
} from '@nestjs/common';

import type { Request } from 'express';

import { EnrollmentService } from './enrollment.service.js';
import { EnrollCourseDto } from './dto/enroll-course.dto.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    email: string;
    role: string;
  };
}

@Controller('enrollments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EnrollmentController {
  constructor(
    private readonly enrollmentService: EnrollmentService,
  ) {}

  // Student: Enroll in a course using its code
  @Post()
  @Roles('Student')
  enroll(
    @Req() req: AuthenticatedRequest,
    @Body() dto: EnrollCourseDto,
  ) {
    return this.enrollmentService.enroll(
      req.user.userId,
      dto,
    );
  }

  // Student: View their enrolled courses
  @Get('my-courses')
  @Roles('Student')
  findMyCourses(@Req() req: AuthenticatedRequest) {
    return this.enrollmentService.findMyCourses(
      req.user.userId,
    );
  }

  // Faculty: View students enrolled in their course
  @Get('course/:courseId/students')
  @Roles('Faculty')
  findCourseStudents(
    @Req() req: AuthenticatedRequest,
    @Param('courseId', ParseIntPipe) courseId: number,
  ) {
    return this.enrollmentService.findCourseStudents(
      req.user.userId,
      courseId,
    );
  }

  // Student: Drop an enrolled course
  @Delete('course/:courseId')
  @Roles('Student')
  dropCourse(
    @Req() req: AuthenticatedRequest,
    @Param('courseId', ParseIntPipe) courseId: number,
  ) {
    return this.enrollmentService.dropCourse(
      req.user.userId,
      courseId,
    );
  }
}
