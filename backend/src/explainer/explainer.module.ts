import { Module } from '@nestjs/common';
import { ExplainerController } from './explainer.controller.js';
import { ExplainerService } from './explainer.service.js';

@Module({
  controllers: [ExplainerController],
  providers: [ExplainerService],
})
export class ExplainerModule {}
