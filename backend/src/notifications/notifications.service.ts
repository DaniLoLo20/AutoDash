import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}
  findAll(userId: string)       { return this.prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 50 }); }
  markRead(id: string)          { return this.prisma.notification.update({ where: { id }, data: { isRead: true, readAt: new Date() } }); }
  markAllRead(userId: string)   { return this.prisma.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true, readAt: new Date() } }); }
  async getUnreadCount(userId: string) { return { count: await this.prisma.notification.count({ where: { userId, isRead: false } }) }; }
}
