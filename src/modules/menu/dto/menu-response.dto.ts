import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class MenuResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ example: 'Posts' })
  name: string;

  @ApiProperty({ example: 'file-text' })
  icon: string;

  @ApiProperty({ example: '/posts' })
  route: string;

  @ApiProperty({ example: 'posts' })
  resource: string;

  @ApiProperty({ example: 0 })
  order: number;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiPropertyOptional({ example: null, nullable: true })
  parentId: string | null;

  @ApiPropertyOptional({ type: () => [MenuResponseDto] })
  children?: MenuResponseDto[];

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updatedAt: Date;
}
