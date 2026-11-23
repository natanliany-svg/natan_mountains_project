import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from '../entities/user.entity.js';

// (#23)
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  // (#23)
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.userId) {
      throw new ForbiddenException('Access denied: Admins only');
    }

    const dbUser = await this.userRepository.findOne({
      where: { id: user.userId },
    });

    if (!dbUser || dbUser.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Access denied: Admins only');
    }

    return true;
  }
}
