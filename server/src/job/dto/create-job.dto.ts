import { IsString, IsNotEmpty, IsArray, ValidateNested, IsOptional, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

class JobProductDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  stockStatus: string; // 'มีของ', 'OOS', 'N'

  @IsNumber()
  @IsOptional()
  stockNumber?: number;

  @IsNumber()
  @IsOptional()
  hook?: number;

  @IsNumber()
  @IsOptional()
  order?: number;

  @IsString()
  @IsOptional()
  reasonN?: string;
}

export class CreateJobDto {
  @IsString()
  @IsNotEmpty()
  merCode: string;

  @IsString()
  @IsNotEmpty()
  branchCode: string;

  @IsString()
  @IsNotEmpty()
  visitDate: string; // รูปแบบ 'YYYY-MM-DD'

  @IsString()
  @IsNotEmpty()
  inspectionRound: string;

  @IsString()
  @IsOptional()
  shopRemark?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => JobProductDto)
  products: JobProductDto[];
}