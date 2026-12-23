import { Test } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import { vi } from 'vitest';
import request from 'supertest';
import { ExplainerController } from './explainer.controller.js';
import { ExplainerService } from './explainer.service.js';

describe('POST /explain', () => {
  const explainCode = vi.fn();
  const createApp = async () => {
    const module = await Test.createTestingModule({
      controllers: [ExplainerController],
      providers: [{ provide: ExplainerService, useValue: { explainCode } }],
    }).compile();
    const app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    return app.init();
  };

  let app: Awaited<ReturnType<typeof createApp>>;
  beforeAll(async () => {
    app = await createApp();
  });
  afterAll(async () => {
    await app.close();
  });

  it.each([
    ['ruby', 'puts 1'],
    ['python', '  \n'],
    ['javascript', 123],
    ['python', 'x'.repeat(10001)],
  ])('rejects invalid input for %s', async (language, code) => {
    explainCode.mockClear();
    await request(app.getHttpServer())
      .post('/explain')
      .send({ language, code })
      .expect(400);
    expect(explainCode).not.toHaveBeenCalled();
  });

  it('preserves indentation and strips extra properties', async () => {
    const input = { language: 'python', code: 'if True:\n    print(1)' };
    const result = {
      success: true,
      language: input.language,
      explanation: 'Prints 1.',
    };
    explainCode.mockResolvedValueOnce(result);
    await request(app.getHttpServer())
      .post('/explain')
      .send({ ...input, extra: true })
      .expect(201, result);
    expect(explainCode).toHaveBeenCalledWith(input);
  });
});
