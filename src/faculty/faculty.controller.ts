
import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';

import { FacultyService } from './faculty.service.js';
import { CreateFacultyDto } from './dto/create-faculty.dto.js';
import { UpdateFacultyDto } from './dto/update-faculty.dto.js';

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

@Controller('faculty')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FacultyController {
  constructor(private readonly facultyService: FacultyService) {}

  // Admin: Create Faculty account and profile
  @Post()
  @Roles('Admin')
  create(@Body() dto: CreateFacultyDto) {
    return this.facultyService.create(dto);
  }

  // Admin: View all Faculty members
  @Get()
  @Roles('Admin')
  findAll() {
    return this.facultyService.findAll();
  }

  // Admin: View one Faculty member
  @Get(':id')
  @Roles('Admin')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.facultyService.findOne(id);
  }

  // Faculty: View own profile
  @Get('profile/me')
  @Roles('Faculty')
  findMyProfile(@Req() req: AuthenticatedRequest) {
    return this.facultyService.findMyProfile(req.user.userId);
  }

  // Faculty: Update own profile
  @Patch('profile/me')
  @Roles('Faculty')
  updateMyProfile(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpdateFacultyDto,
  ) {
    return this.facultyService.updateMyProfile(req.user.userId, dto);
  }
}
