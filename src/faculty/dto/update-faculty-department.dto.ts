
import {
  IsInt,
  Min,
} from 'class-validator';

export class UpdateFacultyDepartmentDto {
  @IsInt()
  @Min(1)
  departmentId: number;
}
