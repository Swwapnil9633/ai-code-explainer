import { Body, Controller, Post } from '@nestjs/common';
import { ExplainerService } from './explainer.service.js';
import { ExplainDto } from './dto/explainer.dto.js';

@Controller('explain')
export class ExplainerController {
  constructor(private readonly explainerService: ExplainerService) {}

  @Post()
  async explain(@Body() body: ExplainDto) {
    return this.explainerService.explainCode(body);
  }
}
