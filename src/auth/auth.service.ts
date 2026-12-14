import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { JwtService } from '@nestjs/jwt';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import * as bcrypt from 'bcrypt';


// TEMPORARY PASSWORD HASH TEST If you want to create a Admin password
const passwordHash = await bcrypt.hash('Admin21', 10);

console.log('TEST PASSWORD:', 'Admin21');
console.log('GENERATED HASH:', passwordHash);


@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

 

  async findAvailableDepartments() {
  return this.prisma.department.findMany({
    select: {
      departmentId: true,
      departmentName: true,
      description: true,
    },
    orderBy: {
      departmentName: 'asc',
    },
  });
}



async register(dto: RegisterDto) {
  // Check if email already exists
  const existingUser = await this.prisma.user.findUnique({
    where: { email: dto.email },
  });

  if (existingUser) {
    throw new ConflictException('Email is already registered');
  }

  // Check if selected department exists
  const department = await this.prisma.department.findUnique({
    where: {
      departmentId: dto.departmentId,
    },
  });

  if (!department) {
    throw new NotFoundException(
      'Selected department does not exist.',
    );
  }

  // Hash password
  const passwordHash = await bcrypt.hash(dto.password, 10);

  // Create User and Student together
  const result = await this.prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: dto.email,
        passwordHash,
        role: 'Student',
      },
    });

    const student = await tx.student.create({
      data: {
        userId: user.userId,
        departmentId: dto.departmentId,
        name: dto.name,
      },
      include: {
        department: true,
      },
    });

    return {
      user: {
        userId: user.userId,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
      student: {
        studentId: student.studentId,
        name: student.name,
        department: student.department,
      },
    };
  });

  return {
    message: 'Student registered successfully',
    ...result,
  };
}


  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatch = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );

    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload = {
      sub: user.userId,
      email: user.email,
      role: user.role,
    };

    return {
      message: 'Login successful',
      access_token: await this.jwtService.signAsync(payload),
    };
  }




  
}