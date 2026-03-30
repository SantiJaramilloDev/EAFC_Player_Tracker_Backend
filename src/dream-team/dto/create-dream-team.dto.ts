import { IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import type { Formation } from '../schemas/dream-team.schema';

export class CreateDreamTeamDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  name: string;

  @IsEnum(['4-3-3', '4-4-2', '3-5-2', '4-2-3-1', '5-3-2'], {
    message:
      'Formación inválida. Usa una de: 4-3-3, 4-4-2, 3-5-2, 4-2-3-1, 5-3-2',
  })
  formation: Formation;
}
