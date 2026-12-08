
import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';

import { FacultyService } from './faculty.service.js';
import { CreateFacultyDto } from './dto/create-faculty.dto.js';
import { UpdateFacultyDepartmentDto } from './dto/update-faculty-department.dto.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller('admin/faculty')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Admin')
export class AdminFacultyController {
  constructor(private readonly facultyService: FacultyService) {}

  // Admin: Create Faculty account and profile
  @Post()
  create(@Body() dto: CreateFacultyDto) {
    return this.facultyService.create(dto);
  }

  // Admin: View all Faculty members
  @Get()
  findAll() {
    return this.facultyService.findAll();
  }

  // Admin: View one Faculty member
  @Get(':facultyId')
  findOne(
    @Param('facultyId', ParseIntPipe) facultyId: number,
  ) {
    return this.facultyService.findOne(facultyId);
  }

  // Admin: Change Faculty department
  @Patch(':facultyId/department')
  updateDepartment(
    @Param('facultyId', ParseIntPipe) facultyId: number,
    @Body() dto: UpdateFacultyDepartmentDto,
  ) {
    return this.facultyService.updateDepartment(
      facultyId,
      dto.departmentId,
    );
  }
}
