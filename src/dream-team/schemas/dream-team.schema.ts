import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type DreamTeamDocument = DreamTeam & Document;

// ─── Formaciones disponibles ───────────────────────────────────────────────────

export type Formation = '4-3-3' | '4-4-2' | '3-5-2' | '4-2-3-1' | '5-3-2';

/** Definición de slots por formación (posición + label descriptivo) */
export const FORMATION_SLOTS: Record<
  Formation,
  { position: string; label: string }[]
> = {
  '4-3-3': [
    { position: 'POR', label: 'Portero' },
    { position: 'LI', label: 'Lateral Izquierdo' },
    { position: 'DFC', label: 'Defensa Central 1' },
    { position: 'DFC', label: 'Defensa Central 2' },
    { position: 'LD', label: 'Lateral Derecho' },
    { position: 'MCD', label: 'Mediocentro Defensivo' },
    { position: 'MC', label: 'Mediocentro 1' },
    { position: 'MC', label: 'Mediocentro 2' },
    { position: 'EI', label: 'Extremo Izquierdo' },
    { position: 'DC', label: 'Delantero Centro' },
    { position: 'ED', label: 'Extremo Derecho' },
  ],
  '4-4-2': [
    { position: 'POR', label: 'Portero' },
    { position: 'LI', label: 'Lateral Izquierdo' },
    { position: 'DFC', label: 'Defensa Central 1' },
    { position: 'DFC', label: 'Defensa Central 2' },
    { position: 'LD', label: 'Lateral Derecho' },
    { position: 'MI', label: 'Medio Izquierdo' },
    { position: 'MC', label: 'Mediocentro 1' },
    { position: 'MC', label: 'Mediocentro 2' },
    { position: 'MD', label: 'Medio Derecho' },
    { position: 'DC', label: 'Delantero Centro 1' },
    { position: 'DC', label: 'Delantero Centro 2' },
  ],
  '3-5-2': [
    { position: 'POR', label: 'Portero' },
    { position: 'DFC', label: 'Defensa Central 1' },
    { position: 'DFC', label: 'Defensa Central 2' },
    { position: 'DFC', label: 'Defensa Central 3' },
    { position: 'MI', label: 'Carrilero Izquierdo' },
    { position: 'MCD', label: 'Mediocentro Defensivo' },
    { position: 'MC', label: 'Mediocentro' },
    { position: 'MCO', label: 'Mediocentro Ofensivo' },
    { position: 'MD', label: 'Carrilero Derecho' },
    { position: 'DC', label: 'Delantero Centro 1' },
    { position: 'DC', label: 'Delantero Centro 2' },
  ],
  '4-2-3-1': [
    { position: 'POR', label: 'Portero' },
    { position: 'LI', label: 'Lateral Izquierdo' },
    { position: 'DFC', label: 'Defensa Central 1' },
    { position: 'DFC', label: 'Defensa Central 2' },
    { position: 'LD', label: 'Lateral Derecho' },
    { position: 'MCD', label: 'Mediocentro Defensivo 1' },
    { position: 'MCD', label: 'Mediocentro Defensivo 2' },
    { position: 'EI', label: 'Extremo Izquierdo' },
    { position: 'MCO', label: 'Mediocentro Ofensivo' },
    { position: 'ED', label: 'Extremo Derecho' },
    { position: 'DC', label: 'Delantero Centro' },
  ],
  '5-3-2': [
    { position: 'POR', label: 'Portero' },
    { position: 'LI', label: 'Carrilero Izquierdo' },
    { position: 'DFC', label: 'Defensa Central 1' },
    { position: 'DFC', label: 'Defensa Central 2' },
    { position: 'DFC', label: 'Defensa Central 3' },
    { position: 'LD', label: 'Carrilero Derecho' },
    { position: 'MC', label: 'Mediocentro 1' },
    { position: 'MC', label: 'Mediocentro 2' },
    { position: 'MC', label: 'Mediocentro 3' },
    { position: 'DC', label: 'Delantero Centro 1' },
    { position: 'DC', label: 'Delantero Centro 2' },
  ],
};

// ─── Sub-schema: Slot de jugador ──────────────────────────────────────────────

@Schema({ _id: false })
export class PlayerSnapshot {
  @Prop() playerId: number;
  @Prop() name: string; // commonName ?? firstName + lastName
  @Prop() avatarUrl: string;
  @Prop() shieldUrl: string;
  @Prop() overallRating: number;
  @Prop() position: string; // shortLabel
  @Prop() nationality: string;
  @Prop() team: string;
}
export const PlayerSnapshotSchema =
  SchemaFactory.createForClass(PlayerSnapshot);

@Schema({ _id: false })
export class DreamTeamSlot {
  @Prop({ required: true })
  slotIndex: number; // índice dentro de la formación (0-10)

  @Prop({ required: true })
  position: string; // posición esperada (DC, POR, etc.)

  @Prop({ required: true })
  label: string; // descripción (ej. "Defensa Central 1")

  @Prop({ type: PlayerSnapshotSchema, default: null })
  player: PlayerSnapshot | null; // null si el slot está vacío
}
export const DreamTeamSlotSchema = SchemaFactory.createForClass(DreamTeamSlot);

// ─── Schema principal: Dream Team ─────────────────────────────────────────────

@Schema({ timestamps: true, collection: 'dream_teams' })
export class DreamTeam {
  @Prop({ required: true })
  name: string;

  @Prop({
    required: true,
    enum: ['4-3-3', '4-4-2', '3-5-2', '4-2-3-1', '5-3-2'],
  })
  formation: Formation;

  @Prop({ type: [DreamTeamSlotSchema], default: [] })
  slots: DreamTeamSlot[];

  @Prop({ default: 0 })
  filledSlots: number; // cuántos slots tienen jugador asignado
}

export const DreamTeamSchema = SchemaFactory.createForClass(DreamTeam);
