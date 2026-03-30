import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  Max,
} from 'class-validator';

export class AssignPlayerDto {
  @IsInt()
  @Min(0)
  @Max(10)
  slotIndex: number;

  /** ID del jugador de EA. Si se omite o es null, se limpia el slot. */
  @IsOptional()
  @IsInt()
  playerId?: number | null;
}

export class UpdateDreamTeamDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;
}
