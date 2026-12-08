
import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';

import type { Request } from 'express';

import { FacultyService } from './faculty.service.js';
import { UpdateFacultyDto } from './dto/update-faculty.dto.js';
import { ChangeFacultyPasswordDto } from './dto/change-faculty-password.dto.js';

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
@Roles('Faculty')
export class FacultyController {
  constructor(private readonly facultyService: FacultyService) {}

  // Faculty: View own profile
  @Get('profile/me')
  findMyProfile(@Req() req: AuthenticatedRequest) {
    return this.facultyService.findMyProfile(req.user.userId);
  }

  // Faculty: Update own name
  @Patch('profile/me')
  updateMyProfile(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpdateFacultyDto,
  ) {
    return this.facultyService.updateMyProfile(
      req.user.userId,
      dto,
    );
  }

  // Faculty: Change own password
  @Patch('change-password')
  changePassword(
    @Req() req: AuthenticatedRequest,
    @Body() dto: ChangeFacultyPasswordDto,
  ) {
    return this.facultyService.changePassword(
      req.user.userId,
      dto.currentPassword,
      dto.newPassword,
      dto.confirmPassword,
    );
  }
}
