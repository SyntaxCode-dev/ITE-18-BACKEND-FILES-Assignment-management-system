
import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import * as bcrypt from 'bcrypt';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateFacultyDto } from './dto/create-faculty.dto.js';
import { UpdateFacultyDto } from './dto/update-faculty.dto.js';

@Injectable()
export class FacultyService {
  constructor(private prisma: PrismaService) {}

  // Admin: Create Faculty account and profile
  async create(dto: CreateFacultyDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email is already registered.');
    }

    const department = await this.prisma.department.findUnique({
      where: { departmentId: dto.departmentId },
    });

    if (!department) {
      throw new NotFoundException('Department not found.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const faculty = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: dto.email,
          passwordHash,
          role: 'Faculty',
        },
      });

      return tx.faculty.create({
        data: {
          userId: user.userId,
          departmentId: dto.departmentId,
          name: dto.name,
        },
        select: {
          facultyId: true,
          userId: true,
          departmentId: true,
          name: true,
          department: true,
        },
      });
    });

    return faculty;
  }

  // Faculty: View own profile
  async findMyProfile(userId: number) {
    const faculty = await this.prisma.faculty.findUnique({
      where: { userId },
      include: {
        department: true,
      },
    });

    if (!faculty) {
      throw new NotFoundException('Faculty profile not found.');
    }

    return faculty;
  }

  // Faculty: Update own profile
  async updateMyProfile(userId: number, dto: UpdateFacultyDto) {
    const faculty = await this.prisma.faculty.findUnique({
      where: { userId },
    });

    if (!faculty) {
      throw new NotFoundException('Faculty profile not found.');
    }

    if (dto.departmentId !== undefined) {
      const department = await this.prisma.department.findUnique({
        where: { departmentId: dto.departmentId },
      });

      if (!department) {
        throw new NotFoundException('Department not found.');
      }
    }

    return this.prisma.faculty.update({
      where: { userId },
      data: dto,
      include: {
        department: true,
      },
    });
  }

  // Admin: View all Faculty members
  async findAll() {
    return this.prisma.faculty.findMany({
      include: { department: true },
      orderBy: { facultyId: 'asc' },
    });
  }

  // Admin: View one Faculty member
  async findOne(facultyId: number) {
    const faculty = await this.prisma.faculty.findUnique({
      where: { facultyId },
      include: { department: true },
    });

    if (!faculty) {
      throw new NotFoundException('Faculty not found.');
    }

    return faculty;
  }
}
