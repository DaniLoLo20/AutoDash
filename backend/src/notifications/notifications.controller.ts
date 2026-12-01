import { Controller, Get, Patch, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private svc: NotificationsService) {}
  @Get()              findAll(@CurrentUser() u: any)      { return this.svc.findAll(u.id); }
  @Get('unread-count') unread(@CurrentUser() u: any)      { return this.svc.getUnreadCount(u.id); }
  @Patch(':id/read')  read(@Param('id') id: string)       { return this.svc.markRead(id); }
  @Patch('read-all')  readAll(@CurrentUser() u: any)      { return this.svc.markAllRead(u.id); }
}
