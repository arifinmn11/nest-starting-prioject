import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

export class MenuResponseDto {
  @Expose()
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @Expose()
  @ApiProperty({ example: 'Posts' })
  name: string;

  @Expose()
  @ApiProperty({ example: 'file-text' })
  icon: string;

  @Expose()
  @ApiProperty({ example: '/posts' })
  route: string;

  @Expose()
  @ApiProperty({ example: 'posts' })
  resource: string;

  @Expose()
  @ApiProperty({ example: 0 })
  order: number;

  @Expose()
  @ApiProperty({ example: true })
  isActive: boolean;

  @Expose()
  @ApiPropertyOptional({ example: null, nullable: true })
  parentId: string | null;

  @Expose()
  @ApiPropertyOptional({ type: () => [MenuResponseDto] })
  @Type(() => MenuResponseDto)
  children?: MenuResponseDto[];

  @Expose()
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt: Date;

  @Expose()
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updatedAt: Date;
}
