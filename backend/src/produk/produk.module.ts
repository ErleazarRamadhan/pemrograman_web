import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProdukService } from './produk.service.js';
import { ProdukController } from './produk.controller.js';
import { DrafProdukController } from './draf-produk.controller.js';

@Module({
  imports: [AuthModule],
  controllers: [ProdukController, DrafProdukController],
  providers: [PrismaService, ProdukService],
})
export class ProdukModule {}
