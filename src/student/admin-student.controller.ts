import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';

import { StudentService } from './student.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller('students')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Admin')
export class AdminStudentController {
  constructor(private readonly studentService: StudentService) {}

  // Admin: View all students
  @Get()
  findAll() {
    return this.studentService.findAll();
  }

  // Admin: View one student
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.studentService.findOne(id);
  }
}