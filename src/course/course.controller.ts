
import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';

import { CourseService } from './course.service.js';
import { CreateCourseDto } from './dto/create-course.dto.js';
import { UpdateCourseDto } from './dto/update-course.dto.js';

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

@Controller('courses')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Faculty')
export class CourseController {
  constructor(
    private readonly courseService: CourseService,
  ) {}

  // Faculty: Create a course
  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateCourseDto,
  ) {
    return this.courseService.create(req.user.userId, dto);
  }

  // Faculty: View their own courses
  @Get()
  findAll(@Req() req: AuthenticatedRequest) {
    return this.courseService.findAll(req.user.userId);
  }

  // Faculty: View one of their own courses
  @Get(':id')
  findOne(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.courseService.findOne(req.user.userId, id);
  }

  // Faculty: Update their own course
  @Patch(':id')
  update(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCourseDto,
  ) {
    return this.courseService.update(
      req.user.userId,
      id,
      dto,
    );
  }

  // Faculty: Delete their own course
  @Delete(':id')
  remove(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.courseService.remove(req.user.userId, id);
  }
}
