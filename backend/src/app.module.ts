import { ConfigModule } from '@nestjs/config';
import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ExplainerModule } from './explainer/explainer.module.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), ExplainerModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
