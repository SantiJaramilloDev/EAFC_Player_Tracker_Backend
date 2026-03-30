import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  DreamTeam,
  DreamTeamDocument,
  FORMATION_SLOTS,
  Formation,
} from './schemas/dream-team.schema';
import { PlayersService } from '../players/players.service';
import { CreateDreamTeamDto } from './dto/create-dream-team.dto';
import {
  AssignPlayerDto,
  UpdateDreamTeamDto,
} from './dto/update-dream-team.dto';

@Injectable()
export class DreamTeamService {
  constructor(
    @InjectModel(DreamTeam.name)
    private readonly dreamTeamModel: Model<DreamTeamDocument>,
    private readonly playersService: PlayersService,
  ) {}

  // ─── Crear Dream Team ──────────────────────────────────────────────────────

  async create(dto: CreateDreamTeamDto): Promise<DreamTeam> {
    const slotDefs = FORMATION_SLOTS[dto.formation];
    const slots = slotDefs.map((def, index) => ({
      slotIndex: index,
      position: def.position,
      label: def.label,
      player: null,
    }));

    const dreamTeam = new this.dreamTeamModel({
      name: dto.name,
      formation: dto.formation,
      slots,
      filledSlots: 0,
    });

    return dreamTeam.save();
  }

  // ─── Listar todos ──────────────────────────────────────────────────────────

  async findAll(): Promise<DreamTeam[]> {
    return this.dreamTeamModel.find().sort({ createdAt: -1 }).lean();
  }

  // ─── Obtener uno ───────────────────────────────────────────────────────────

  async findOne(id: string): Promise<DreamTeam> {
    const dt = await this.dreamTeamModel.findById(id).lean();
    if (!dt) throw new NotFoundException(`Dream Team ${id} no encontrado.`);
    return dt as DreamTeam;
  }

  // ─── Asignar jugador a un slot ────────────────────────────────────────────

  async assignPlayer(id: string, dto: AssignPlayerDto): Promise<DreamTeam> {
    const dreamTeam = await this.dreamTeamModel.findById(id);
    if (!dreamTeam)
      throw new NotFoundException(`Dream Team ${id} no encontrado.`);

    const { slotIndex, playerId } = dto;

    // Verificar que el slot existe en la formación
    if (slotIndex < 0 || slotIndex >= dreamTeam.slots.length) {
      throw new BadRequestException(
        `Slot ${slotIndex} no existe en la formación ${dreamTeam.formation}.`,
      );
    }

    // Si playerId es null → limpiar el slot
    if (playerId === null || playerId === undefined) {
      dreamTeam.slots[slotIndex].player = null;
      dreamTeam.filledSlots = dreamTeam.slots.filter(
        (s) => s.player !== null,
      ).length;
      return dreamTeam.save();
    }

    // Verificar que el jugador existe
    const player = await this.playersService.findOne(playerId);
    if (!player) {
      throw new NotFoundException(
        `Jugador con ID ${playerId} no encontrado en la base de datos.`,
      );
    }

    // Verificar que el jugador no esté ya en otro slot del mismo dream team
    const alreadyAssigned = dreamTeam.slots.some(
      (s, i) => i !== slotIndex && s.player?.playerId === playerId,
    );
    if (alreadyAssigned) {
      throw new BadRequestException(
        `El jugador ya está asignado a otro slot en este Dream Team.`,
      );
    }

    // Asignar el snapshot del jugador
    const name =
      player.commonName ??
      `${player.firstName ?? ''} ${player.lastName ?? ''}`.trim();

    dreamTeam.slots[slotIndex].player = {
      playerId: player.id,
      name,
      avatarUrl: player.avatarUrl ?? '',
      shieldUrl: player.shieldUrl ?? '',
      overallRating: player.overallRating,
      position: player.position?.shortLabel ?? '',
      nationality: player.nationality?.label ?? '',
      team: player.team?.label ?? '',
    };

    dreamTeam.filledSlots = dreamTeam.slots.filter(
      (s) => s.player !== null,
    ).length;

    return dreamTeam.save();
  }

  // ─── Actualizar nombre ────────────────────────────────────────────────────

  async updateName(id: string, dto: UpdateDreamTeamDto): Promise<DreamTeam> {
    const dreamTeam = await this.dreamTeamModel.findById(id);
    if (!dreamTeam)
      throw new NotFoundException(`Dream Team ${id} no encontrado.`);

    if (dto.name) dreamTeam.name = dto.name;
    return dreamTeam.save();
  }

  // ─── Eliminar ──────────────────────────────────────────────────────────────

  async remove(id: string): Promise<{ deleted: boolean }> {
    const result = await this.dreamTeamModel.findByIdAndDelete(id);
    if (!result) throw new NotFoundException(`Dream Team ${id} no encontrado.`);
    return { deleted: true };
  }

  // ─── Limpiar todos los slots ───────────────────────────────────────────────

  async clearSlots(id: string): Promise<DreamTeam> {
    const dreamTeam = await this.dreamTeamModel.findById(id);
    if (!dreamTeam)
      throw new NotFoundException(`Dream Team ${id} no encontrado.`);

    dreamTeam.slots.forEach((slot) => {
      slot.player = null;
    });
    dreamTeam.filledSlots = 0;
    return dreamTeam.save();
  }

  // ─── Formaciones disponibles (helper para el frontend) ─────────────────────

  getFormations() {
    return Object.entries(FORMATION_SLOTS).map(([formation, slots]) => ({
      formation,
      totalSlots: slots.length,
      slots: slots.map((s, i) => ({ slotIndex: i, ...s })),
    }));
  }
}
