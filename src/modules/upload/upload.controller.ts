import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiConsumes,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import {
  imageStorage,
  imageFileFilter,
  MAX_FILE_SIZE,
} from '../../common/utils/upload.util';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('Uploads')
@Controller({ path: 'upload', version: '1' })
@UseGuards(PermissionsGuard)
@ApiBearerAuth()
export class UploadController {
  constructor(private configService: ConfigService) {}

  @Post('image')
  @Permissions('posts:create', 'posts:update') // Require post creation/update permissions since this is meant for article inline images
  @UseInterceptors(
    FileInterceptor('file', {
      storage: imageStorage,
      fileFilter: imageFileFilter,
      limits: { fileSize: MAX_FILE_SIZE },
    }),
  )
  @ApiOperation({
    summary: 'Upload an image for rich text editor inline content',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Image file (JPEG, PNG, WebP, GIF — max 5 MB)',
        },
      },
    },
  })
  uploadImage(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: MAX_FILE_SIZE }),
          new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp|gif)$/ }),
        ],
        fileIsRequired: true,
      }),
    )
    file: Express.Multer.File,
  ) {
    const appUrl = this.configService.get<string>(
      'APP_URL',
      `http://localhost:${this.configService.get<number>('app.port', 3000)}`,
    );
    const url = `${appUrl}/uploads/images/${file.filename}`;

    return {
      success: true,
      data: {
        url,
      },
      message: 'Image uploaded successfully',
    };
  }
}
