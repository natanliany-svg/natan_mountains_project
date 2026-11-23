import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TrailsController } from './trails.controller.js';
import { TrailsService } from './trails.service.js';
import { User } from '../auth/entities/user.entity.js';

// (#60)
describe('TrailsController', () => {
  let controller: TrailsController;
  let mockService: {
    findByMountain: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  const mockUser = {
    userId: 1,
    email: 'user@mountain.com',
    role: 'user' as any,
  };

  beforeEach(async () => {
    mockService = {
      findByMountain: vi.fn().mockResolvedValue([]),
      create: vi.fn().mockResolvedValue({ id: 1 }),
      update: vi.fn().mockResolvedValue({ id: 1 }),
      remove: vi.fn().mockResolvedValue({ message: 'Trail deleted successfully' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TrailsController],
      providers: [
        {
          provide: TrailsService,
          useValue: mockService,
        },
        {
          provide: getRepositoryToken(User),
          useValue: { findOne: vi.fn() },
        },
      ],
    }).compile();

    controller = module.get<TrailsController>(TrailsController);
  });

  // (#60)
  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // (#60)
  it('delegates trail operations to TrailsService', async () => {
    await controller.findByMountain(1);
    expect(mockService.findByMountain).toHaveBeenCalledWith(1);

    await controller.create(
      1,
      { user: mockUser } as any,
      {
        name: 'Summit Loop',
        length: 4.5,
        estimatedTime: 90,
        difficultyLevel: 3,
        isCircular: true,
      },
    );
    expect(mockService.create).toHaveBeenCalledWith(1, mockUser.userId, {
      name: 'Summit Loop',
      length: 4.5,
      estimatedTime: 90,
      difficultyLevel: 3,
      isCircular: true,
    });

    await controller.update(10, { user: mockUser } as any, { isCircular: false });
    expect(mockService.update).toHaveBeenCalledWith(10, mockUser, { isCircular: false });

    await controller.remove(10);
    expect(mockService.remove).toHaveBeenCalledWith(10);
  });
});
