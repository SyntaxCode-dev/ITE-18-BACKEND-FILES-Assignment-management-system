import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';

import { FacultyService } from './faculty.service.js';
import { CreateFacultyDto } from './dto/create-faculty.dto.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller('faculty')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Admin')
export class FacultyController {
  constructor(private readonly facultyService: FacultyService) {}

  // Admin: Create Faculty account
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
@Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
    return this.facultyService.findOne(id);
    }
}