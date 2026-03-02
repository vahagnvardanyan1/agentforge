import { IsString, IsOptional } from 'class-validator';

export class CreateMessageDto {
  @IsString()
  content: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsString()
  senderId: string;

  @IsOptional()
  @IsString()
  receiverId?: string;

  @IsString()
  channelId: string;

  @IsOptional()
  @IsString()
  metadata?: string;
}
