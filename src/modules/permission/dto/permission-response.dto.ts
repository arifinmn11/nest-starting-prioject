import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class PermissionResponseDto {
  @Expose()
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @Expose()
  @ApiProperty({ example: 'posts:create' })
  name: string;

  @Expose()
  @ApiProperty({ example: 'posts' })
  resource: string;

  @Expose()
  @ApiProperty({ example: 'create' })
  action: string;

  @Expose()
  @ApiPropertyOptional({ example: 'Allows creating posts' })
  description?: string | null;

  @Expose()
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt: Date;

  @Expose()
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updatedAt: Date;

  // Hidden: deletedAt, createdBy, updatedBy
}
