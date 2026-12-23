import { IsIn, IsString, Matches, MaxLength } from 'class-validator';

export class ExplainDto {
  @IsIn(['javascript', 'python'])
  language: 'javascript' | 'python';

  @IsString()
  @Matches(/\S/, { message: 'Enter some code to explain.' })
  @MaxLength(10000)
  code: string;
}
