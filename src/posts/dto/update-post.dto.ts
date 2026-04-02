import {
  IsString,
  IsBoolean,
  IsOptional,
  IsArray,
  IsInt,
} from 'class-validator';

export class UpdatePostDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsBoolean()
  @IsOptional()
  published?: boolean;

  @IsArray()
  @IsInt({ each: true })
  @IsOptional()
  categoryIds?: number[];
}
