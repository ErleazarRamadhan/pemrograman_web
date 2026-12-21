import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProdukService } from './produk.service.js';

describe('ProdukService', () => {
  let service: ProdukService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProdukService, { provide: PrismaService, useValue: {} }],
    }).compile();

    service = module.get<ProdukService>(ProdukService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
