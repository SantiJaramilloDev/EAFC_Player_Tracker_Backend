import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PlayerDocument = Player & Document;

// ─── Sub-schemas ──────────────────────────────────────────────────────────────

@Schema({ _id: false })
export class PositionType {
  @Prop() id: string;
  @Prop() name: string;
}
export const PositionTypeSchema = SchemaFactory.createForClass(PositionType);

@Schema({ _id: false })
export class Position {
  @Prop() id: string;
  @Prop() shortLabel: string;
  @Prop({ index: true }) label: string;
  @Prop({ type: PositionTypeSchema }) positionType?: PositionType;
}
export const PositionSchema = SchemaFactory.createForClass(Position);

@Schema({ _id: false })
export class AlternatePosition {
  @Prop() id: string;
  @Prop() label: string;
  @Prop() shortLabel: string;
}
export const AlternatePositionSchema =
  SchemaFactory.createForClass(AlternatePosition);

@Schema({ _id: false })
export class AbilityType {
  @Prop() id: string;
  @Prop() label: string;
}
export const AbilityTypeSchema = SchemaFactory.createForClass(AbilityType);

@Schema({ _id: false })
export class PlayerAbility {
  @Prop() id: string;
  @Prop() label: string;
  @Prop() description: string;
  @Prop() imageUrl: string;
  @Prop({ type: AbilityTypeSchema }) type: AbilityType;
}
export const PlayerAbilitySchema = SchemaFactory.createForClass(PlayerAbility);

@Schema({ _id: false })
export class Team {
  @Prop() id: number;
  @Prop({ index: true }) label: string;
  @Prop() imageUrl: string;
  @Prop() isPopular: boolean;
}
export const TeamSchema = SchemaFactory.createForClass(Team);

@Schema({ _id: false })
export class Nationality {
  @Prop() id: number;
  @Prop({ index: true }) label: string;
  @Prop() imageUrl: string;
}
export const NationalitySchema = SchemaFactory.createForClass(Nationality);

@Schema({ _id: false })
export class Gender {
  @Prop() id: number;
  @Prop() label: string;
}
export const GenderSchema = SchemaFactory.createForClass(Gender);

// ─── Stats (cada stat tiene valor y diff) ─────────────────────────────────────

@Schema({ _id: false })
export class StatValue {
  @Prop() value: number;
  @Prop() diff: number;
}
export const StatValueSchema = SchemaFactory.createForClass(StatValue);

@Schema({ _id: false })
export class Stats {
  // Categorías principales
  @Prop({ type: StatValueSchema }) pac: StatValue;
  @Prop({ type: StatValueSchema }) sho: StatValue;
  @Prop({ type: StatValueSchema }) pas: StatValue;
  @Prop({ type: StatValueSchema }) dri: StatValue;
  @Prop({ type: StatValueSchema }) def: StatValue;
  @Prop({ type: StatValueSchema }) phy: StatValue;

  // Velocidad
  @Prop({ type: StatValueSchema }) acceleration: StatValue;
  @Prop({ type: StatValueSchema }) sprintSpeed: StatValue;

  // Disparo
  @Prop({ type: StatValueSchema }) finishing: StatValue;
  @Prop({ type: StatValueSchema }) shotPower: StatValue;
  @Prop({ type: StatValueSchema }) longShots: StatValue;
  @Prop({ type: StatValueSchema }) volleys: StatValue;
  @Prop({ type: StatValueSchema }) penalties: StatValue;
  @Prop({ type: StatValueSchema }) freeKickAccuracy: StatValue;
  @Prop({ type: StatValueSchema }) headingAccuracy: StatValue;

  // Pase
  @Prop({ type: StatValueSchema }) shortPassing: StatValue;
  @Prop({ type: StatValueSchema }) longPassing: StatValue;
  @Prop({ type: StatValueSchema }) vision: StatValue;
  @Prop({ type: StatValueSchema }) crossing: StatValue;
  @Prop({ type: StatValueSchema }) curve: StatValue;

  // Regate
  @Prop({ type: StatValueSchema }) dribbling: StatValue;
  @Prop({ type: StatValueSchema }) ballControl: StatValue;
  @Prop({ type: StatValueSchema }) agility: StatValue;
  @Prop({ type: StatValueSchema }) balance: StatValue;
  @Prop({ type: StatValueSchema }) reactions: StatValue;
  @Prop({ type: StatValueSchema }) composure: StatValue;

  // Defensa
  @Prop({ type: StatValueSchema }) interceptions: StatValue;
  @Prop({ type: StatValueSchema }) defensiveAwareness: StatValue;
  @Prop({ type: StatValueSchema }) standingTackle: StatValue;
  @Prop({ type: StatValueSchema }) slidingTackle: StatValue;

  // Físico
  @Prop({ type: StatValueSchema }) jumping: StatValue;
  @Prop({ type: StatValueSchema }) stamina: StatValue;
  @Prop({ type: StatValueSchema }) strength: StatValue;
  @Prop({ type: StatValueSchema }) aggression: StatValue;

  // Portero
  @Prop({ type: StatValueSchema }) gkDiving: StatValue;
  @Prop({ type: StatValueSchema }) gkHandling: StatValue;
  @Prop({ type: StatValueSchema }) gkKicking: StatValue;
  @Prop({ type: StatValueSchema }) gkPositioning: StatValue;
  @Prop({ type: StatValueSchema }) gkReflexes: StatValue;
}
export const StatsSchema = SchemaFactory.createForClass(Stats);

// ─── Player principal ──────────────────────────────────────────────────────────

@Schema({ timestamps: true, collection: 'players' })
export class Player {
  @Prop({ required: true, unique: true, index: true })
  id: number;

  @Prop({ index: true })
  rank: number;

  @Prop({ index: true })
  overallRating: number;

  @Prop()
  firstName: string;

  @Prop()
  lastName: string;

  @Prop()
  commonName: string;

  @Prop()
  birthdate: string;

  @Prop()
  height: number;

  @Prop()
  weight: number;

  @Prop()
  skillMoves: number;

  @Prop()
  weakFootAbility: number;

  @Prop()
  preferredFoot: number;

  @Prop({ index: true })
  leagueName: string;

  @Prop()
  avatarUrl: string;

  @Prop()
  shieldUrl: string;

  @Prop({ type: GenderSchema })
  gender: Gender;

  @Prop({ type: NationalitySchema })
  nationality: Nationality;

  @Prop({ type: TeamSchema })
  team: Team;

  @Prop({ type: PositionSchema })
  position: Position;

  @Prop({ type: [AlternatePositionSchema], default: [] })
  alternatePositions: AlternatePosition[];

  @Prop({ type: [PlayerAbilitySchema], default: [] })
  playerAbilities: PlayerAbility[];

  @Prop({ type: StatsSchema })
  stats: Stats;
}

export const PlayerSchema = SchemaFactory.createForClass(Player);

// Índices compuestos para búsquedas frecuentes
PlayerSchema.index({ overallRating: -1, rank: 1 });
PlayerSchema.index({ 'position.shortLabel': 1, overallRating: -1 });
PlayerSchema.index({ 'position.positionType.id': 1, overallRating: -1 });
PlayerSchema.index({ 'nationality.id': 1 });
PlayerSchema.index({ 'team.id': 1 });
PlayerSchema.index({ 'gender.id': 1 });
PlayerSchema.index({ leagueName: 1, overallRating: -1 });
