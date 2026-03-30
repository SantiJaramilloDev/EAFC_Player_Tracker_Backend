import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Player, PlayerDocument } from './schemas/players.schema';

export interface PlayerFilters {
  page?: number;
  limit?: number;
  search?: string;
  position?: string; // shortLabel: DC, POR, MC, etc.
  positionType?: string; // attack | midfielder | defense
  nationality?: number; // ID de nacionalidad
  team?: number; // ID de equipo
  league?: string; // nombre de liga
  gender?: number; // 0 = masculino, 1 = femenino
  minRating?: number;
  maxRating?: number;
  sortBy?: string; // campo de ordenamiento
  sortOrder?: 'asc' | 'desc';
}

@Injectable()
export class PlayersService implements OnApplicationBootstrap {
  private readonly logger = new Logger(PlayersService.name);
  private readonly EA_API_BASE =
    'https://drop-api.ea.com/rating/ea-sports-fc?locale=es&limit=100';
  private isSyncing = false;

  constructor(
    @InjectModel(Player.name)
    private readonly playerModel: Model<PlayerDocument>,
  ) {}

  // ─── Auto-sync al iniciar ──────────────────────────────────────────────────

  async onApplicationBootstrap() {
    const count = await this.playerModel.countDocuments();
    if (count === 0) {
      this.logger.log(
        'Base de datos vacía. Iniciando sincronización completa...',
      );
      void this.syncPlayers();
    } else {
      this.logger.log(
        `Base de datos con ${count} jugadores. Saltando sincronización inicial.`,
      );
    }
  }

  // ─── Sincronización con la API de EA ──────────────────────────────────────

  async syncPlayers(): Promise<{ synced: number; errors: number }> {
    if (this.isSyncing) {
      this.logger.warn('Ya hay una sincronización en curso.');
      return { synced: 0, errors: 0 };
    }

    this.isSyncing = true;
    let offset = 0;
    const batchSize = 100;
    let totalSynced = 0;
    let totalErrors = 0;
    let hasMore = true;

    this.logger.log(
      'Iniciando sincronización de jugadores desde la API de EA...',
    );

    try {
      while (hasMore) {
        const url = `${this.EA_API_BASE}&offset=${offset}`;

        let data: any;
        try {
          const res = await fetch(url);
          if (!res.ok) {
            this.logger.error(
              `Error en la API de EA: ${res.status} ${res.statusText}`,
            );
            break;
          }
          data = await res.json();
        } catch (fetchErr) {
          this.logger.error(`Error fetching offset ${offset}: ${fetchErr}`);
          totalErrors++;
          break;
        }

        const items: any[] = data?.items ?? [];
        if (items.length === 0) {
          hasMore = false;
          break;
        }

        // Procesar en lote con upsert
        const bulkOps = items.map((raw) => ({
          updateOne: {
            filter: { id: raw.id },
            update: { $set: this.cleanPlayer(raw) },
            upsert: true,
          },
        }));

        try {
          const result = await this.playerModel.bulkWrite(bulkOps, {
            ordered: false,
          });
          const count = result.upsertedCount + result.modifiedCount;
          totalSynced += count;
          this.logger.log(
            `Offset ${offset}: ${items.length} jugadores procesados (total: ${totalSynced})`,
          );
        } catch (dbErr) {
          this.logger.error(
            `Error guardando batch en offset ${offset}: ${dbErr}`,
          );
          totalErrors += items.length;
        }

        offset += batchSize;

        // Si recibimos menos de 100, ya llegamos al final
        if (items.length < batchSize) {
          hasMore = false;
        }

        // Pequeña pausa para no saturar la API
        await this.sleep(150);
      }
    } finally {
      this.isSyncing = false;
    }

    this.logger.log(
      `Sincronización completada. Jugadores: ${totalSynced}, Errores: ${totalErrors}`,
    );
    return { synced: totalSynced, errors: totalErrors };
  }

  // ─── Listado con filtros y paginación ────────────────────────────────────

  async findAll(filters: PlayerFilters): Promise<{
    data: Player[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const {
      page = 1,
      limit = 20,
      search,
      position,
      positionType,
      nationality,
      team,
      league,
      gender,
      minRating,
      maxRating,
      sortBy = 'rank',
      sortOrder = 'asc',
    } = filters;

    const query: Record<string, any> = {};

    // Búsqueda por nombre
    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [
        { firstName: regex },
        { lastName: regex },
        { commonName: regex },
      ];
    }

    // Filtros de posición
    if (position) {
      query['position.shortLabel'] = position.toUpperCase();
    }
    if (positionType) {
      query['position.positionType.id'] = positionType;
    }

    // Filtros de entidad
    if (nationality !== undefined) {
      query['nationality.id'] = Number(nationality);
    }
    if (team !== undefined) {
      query['team.id'] = Number(team);
    }
    if (league) {
      query.leagueName = new RegExp(league, 'i');
    }
    if (gender !== undefined) {
      query['gender.id'] = Number(gender);
    }

    // Rango de rating
    if (minRating !== undefined || maxRating !== undefined) {
      query.overallRating = {};
      if (minRating !== undefined) query.overallRating.$gte = Number(minRating);
      if (maxRating !== undefined) query.overallRating.$lte = Number(maxRating);
    }

    const skip = (page - 1) * limit;
    const sortObj: Record<string, 1 | -1> = {
      [sortBy]: sortOrder === 'desc' ? -1 : 1,
    };

    const [data, total] = await Promise.all([
      this.playerModel.find(query).sort(sortObj).skip(skip).limit(limit).lean(),
      this.playerModel.countDocuments(query),
    ]);

    return {
      data: data as Player[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // ─── Detalle de un jugador ────────────────────────────────────────────────

  async findOne(id: number): Promise<Player | null> {
    return this.playerModel.findOne({ id }).lean();
  }

  // ─── Estado de sincronización ─────────────────────────────────────────────

  async getSyncStatus(): Promise<{ isSyncing: boolean; total: number }> {
    const total = await this.playerModel.countDocuments();
    return { isSyncing: this.isSyncing, total };
  }

  // ─── Opciones de filtros disponibles ────────────────────────────────────────

  async getFilterOptions(): Promise<{
    positions: { shortLabel: string; label: string }[];
    positionTypes: { id: string; name: string }[];
    leagues: string[];
    genders: { id: number; label: string }[];
  }> {
    const [positions, positionTypes, leagues, genders] = await Promise.all([
      this.playerModel
        .aggregate([
          {
            $group: {
              _id: '$position.shortLabel',
              label: { $first: '$position.label' },
            },
          },
          { $project: { _id: 0, shortLabel: '$_id', label: 1 } },
          { $sort: { shortLabel: 1 } },
        ])
        .exec(),
      this.playerModel
        .aggregate([
          {
            $group: {
              _id: '$position.positionType.id',
              name: { $first: '$position.positionType.name' },
            },
          },
          { $project: { _id: 0, id: '$_id', name: 1 } },
          { $sort: { id: 1 } },
        ])
        .exec(),
      this.playerModel
        .distinct('leagueName')
        .exec()
        .then((l) => l.filter(Boolean).sort()),
      this.playerModel
        .aggregate([
          { $group: { _id: '$gender.id', label: { $first: '$gender.label' } } },
          { $project: { _id: 0, id: '$_id', label: 1 } },
          { $sort: { id: 1 } },
        ])
        .exec(),
    ]);

    return {
      positions: positions as { shortLabel: string; label: string }[],
      positionTypes: positionTypes as { id: string; name: string }[],
      leagues: leagues,
      genders: genders as { id: number; label: string }[],
    };
  }

  // ─── Utilidades privadas ───────────────────────────────────────────────────

  private cleanPlayer(raw: any): Partial<Player> {
    return {
      id: raw.id,
      rank: raw.rank,
      overallRating: raw.overallRating,
      firstName: raw.firstName ?? '',
      lastName: raw.lastName ?? '',
      commonName: raw.commonName ?? null,
      birthdate: raw.birthdate ?? null,
      height: raw.height ?? 0,
      weight: raw.weight ?? 0,
      skillMoves: raw.skillMoves ?? 0,
      weakFootAbility: raw.weakFootAbility ?? 0,
      preferredFoot: raw.preferredFoot ?? 0,
      leagueName: raw.leagueName ?? null,
      avatarUrl: raw.avatarUrl ?? null,
      shieldUrl: raw.shieldUrl ?? null,
      gender: raw.gender
        ? { id: raw.gender.id, label: raw.gender.label }
        : undefined,
      nationality: raw.nationality
        ? {
            id: raw.nationality.id,
            label: raw.nationality.label,
            imageUrl: raw.nationality.imageUrl,
          }
        : undefined,
      team: raw.team
        ? {
            id: raw.team.id,
            label: raw.team.label,
            imageUrl: raw.team.imageUrl,
            isPopular: raw.team.isPopular ?? false,
          }
        : undefined,
      position: raw.position
        ? {
            id: raw.position.id,
            shortLabel: raw.position.shortLabel,
            label: raw.position.label,
            positionType: raw.position.positionType
              ? {
                  id: raw.position.positionType.id,
                  name: raw.position.positionType.name,
                }
              : undefined,
          }
        : undefined,
      alternatePositions: Array.isArray(raw.alternatePositions)
        ? raw.alternatePositions.map((p: any) => ({
            id: p.id,
            label: p.label,
            shortLabel: p.shortLabel,
          }))
        : [],
      playerAbilities: Array.isArray(raw.playerAbilities)
        ? raw.playerAbilities.map((a: any) => ({
            id: a.id,
            label: a.label,
            description: a.description ?? '',
            imageUrl: a.imageUrl ?? '',
            type: a.type ? { id: a.type.id, label: a.type.label } : undefined,
          }))
        : [],
      stats: raw.stats ? this.cleanStats(raw.stats) : undefined,
    };
  }

  private cleanStats(s: any): any {
    const statKeys = [
      'pac',
      'sho',
      'pas',
      'dri',
      'def',
      'phy',
      'acceleration',
      'sprintSpeed',
      'finishing',
      'shotPower',
      'longShots',
      'volleys',
      'penalties',
      'freeKickAccuracy',
      'headingAccuracy',
      'shortPassing',
      'longPassing',
      'vision',
      'crossing',
      'curve',
      'dribbling',
      'ballControl',
      'agility',
      'balance',
      'reactions',
      'composure',
      'interceptions',
      'defensiveAwareness',
      'standingTackle',
      'slidingTackle',
      'jumping',
      'stamina',
      'strength',
      'aggression',
      'gkDiving',
      'gkHandling',
      'gkKicking',
      'gkPositioning',
      'gkReflexes',
    ];
    const result: Record<string, { value: number; diff: number }> = {};
    for (const key of statKeys) {
      result[key] = {
        value: s[key]?.value ?? 0,
        diff: s[key]?.diff ?? 0,
      };
    }
    return result;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
