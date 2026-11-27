import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';

import { UpdateStudentDto } from './dto/update-student.dto.js';
import { StudentService } from './student.service.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller('students')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Student')
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  // Create your own student profile
  @Post('profile')
  createProfile(
    @Req() req: Request & { user: { userId: number } },
    @Body() dto: CreateStudentDto,
  ) {
    return this.studentService.create(req.user.userId, dto);
  }

  // View your own student profile
  @Get('profile')
  getMyProfile(
    @Req() req: Request & { user: { userId: number } },
  ) {
    return this.studentService.findMyProfile(req.user.userId);
  }


  

  // Update your own student profile
    @Patch('profile')
    updateMyProfile(
    @Req() req: Request & { user: { userId: number } },
    @Body() dto: UpdateStudentDto,
    ) {
    return this.studentService.updateMyProfile(req.user.userId, dto);
    }
}