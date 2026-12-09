import {
  Controller,
  Get,
  UseGuards,
  Req,
} from '@nestjs/common';

import { JwtAuthGuard } from './auth/jwt-auth.guard.js';
import { RolesGuard } from './auth/roles.guard.js';
import { Roles } from './auth/decorators/roles.decorator.js';

@Controller()
export class AppController {

  
@Get('test')
getHello() {
  return {
    message: 'Welcome to the Assignment Grading System API!',
  };
}


  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin')
  @Get('admin')
  adminOnly() {
    return {
      message: 'Welcome Admin!',
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get('faculty-only')
  @Roles('Faculty')
  facultyOnly() {
    return {
      message: 'Welcome Faculty!',
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Student')
  @Get('student')
  studentOnly() {
    return {
      message: 'Welcome Student!',
    };
  }
}