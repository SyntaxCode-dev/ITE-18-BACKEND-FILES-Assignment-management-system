
import {
  Controller,
  Get,
  Patch,
  Param,
  ParseIntPipe,
  Body,
  UseGuards,
} from '@nestjs/common';

import { StudentService } from './student.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UpdateStudentDepartmentDto } from './dto/update-student-department.dto.js';

@Controller('admin/students')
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
  @Get(':studentId')
  findOne(
    @Param('studentId', ParseIntPipe) studentId: number,
  ) {
    return this.studentService.findOne(studentId);
  }

  // Admin: Change a student's department
  @Patch(':studentId/department')
  updateDepartment(
    @Param('studentId', ParseIntPipe) studentId: number,
    @Body() dto: UpdateStudentDepartmentDto,
  ) {
    return this.studentService.updateDepartment(
      studentId,
      dto.departmentId,
    );
  }
}
