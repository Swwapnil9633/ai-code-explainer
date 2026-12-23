import { ConfigService } from '@nestjs/config';
import { vi } from 'vitest';
import OpenAI from 'openai';
import { ExplainerService } from './explainer.service.js';

const create = vi.hoisted(() => vi.fn());
vi.mock('openai', async (importOriginal) => {
  const { default: Client } = await importOriginal<typeof import('openai')>();
  return {
    default: class extends Client {
      constructor() {
        super({ apiKey: 'test' });
        this.responses.create = create;
      }
    },
  };
});

describe('ExplainerService', () => {
  const service = new ExplainerService(
    new ConfigService({ OPENAI_API_KEY: 'test', OPENAI_MODEL: 'test-model' }),
  );
  const input = { language: 'javascript', code: 'console.log(1)' } as const;

  it('sends the snippet as data and returns only the explanation and metadata', async () => {
    create.mockResolvedValueOnce({
      status: 'completed',
      output_text: ' Logs 1. ',
    });
    await expect(service.explainCode(input)).resolves.toEqual({
      success: true,
      language: 'javascript',
      explanation: 'Logs 1.',
    });
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'test-model',
        input: JSON.stringify(input),
        store: false,
      }),
    );
  });

  it('handles a missing key', async () => {
    const unconfigured = new ExplainerService(
      new ConfigService({ OPENAI_API_KEY: ' ' }),
    );
    await expect(unconfigured.explainCode(input)).rejects.toMatchObject({
      status: 503,
    });
  });

  it.each([
    { status: 'completed', output_text: ' ' },
    { status: 'incomplete', output_text: 'Partial' },
  ])('rejects unusable output', async (result) => {
    create.mockResolvedValueOnce(result);
    await expect(service.explainCode(input)).rejects.toMatchObject({
      status: 502,
    });
  });

  it.each([
    [new OpenAI.APIConnectionTimeoutError(), 504],
    [new OpenAI.APIError(429, undefined, 'private', new Headers()), 503],
    [new Error('private'), 502],
  ] as const)('sanitizes provider failures (%#)', async (error, status) => {
    create.mockRejectedValueOnce(error);
    await expect(service.explainCode(input)).rejects.toMatchObject({
      status,
      message: expect.not.stringContaining('private'),
    });
  });
});
