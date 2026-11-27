
import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';


@Injectable()
export class StudentService {
  constructor(private prisma: PrismaService) {}

  // Create own student profile
  async create(userId: number, dto: CreateStudentDto) {
    // Check if user exists and has Student role
    const user = await this.prisma.user.findUnique({
      where: { userId },
    });

    if (!user || user.role !== 'Student') {
      throw new ForbiddenException(
        'Only Student accounts can create student profiles.',
      );
    }

    // Check if student profile already exists
    const existingStudent = await this.prisma.student.findUnique({
      where: { userId },
    });

    if (existingStudent) {
      throw new ConflictException(
        'You already have a student profile.',
      );
    }

    // Check if department exists
    const department = await this.prisma.department.findUnique({
      where: { departmentId: dto.departmentId },
    });

    if (!department) {
      throw new NotFoundException('Department not found.');
    }

    return this.prisma.student.create({
      data: {
        userId,
        departmentId: dto.departmentId,
        name: dto.name,
      },
    });
  }

  // View own profile
  async findMyProfile(userId: number) {
    const student = await this.prisma.student.findUnique({
      where: { userId },
      include: {
        department: true,
      },
    });

    if (!student) {
      throw new NotFoundException('Student profile not found.');
    }

    return student;
  }




  // Update own student profile
  async updateMyProfile(userId: number, dto: UpdateStudentDto) {
  const student = await this.prisma.student.findUnique({
    where: { userId },
  });

  if (!student) {
    throw new NotFoundException('Student profile not found.');
  }

  // Check whether the new department exists
  if (dto.departmentId !== undefined) {
    const department = await this.prisma.department.findUnique({
      where: { departmentId: dto.departmentId },
    });

    if (!department) {
      throw new NotFoundException('Department not found.');
    }
  }

  return this.prisma.student.update({
    where: { userId },
    data: {
      ...(dto.name !== undefined && { name: dto.name }),
      ...(dto.departmentId !== undefined && {
        departmentId: dto.departmentId,
      }),
    },
    include: {
      department: true,
    },
  });
}





// Admin: View all student profiles
async findAll() {
  return this.prisma.student.findMany({
    include: {
      department: true,
    },
    orderBy: {
      studentId: 'asc',
    },
  });
}

// Admin: View a specific student profile
async findOne(studentId: number) {
  const student = await this.prisma.student.findUnique({
    where: { studentId },
    include: {
      department: true,
    },
  });

  if (!student) {
    throw new NotFoundException('Student profile not found.');
  }

  return student;
}



}
