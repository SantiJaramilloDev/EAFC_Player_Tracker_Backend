import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { PlayersService, PlayerFilters } from './players.service';

@Controller('players')
export class PlayersController {
  constructor(private readonly playersService: PlayersService) {}

  /**
   * GET /players
   * Lista de jugadores con filtros y paginación
   *
   * Query params:
   *  - page, limit
   *  - search (nombre)
   *  - position (shortLabel: DC, POR, MC...)
   *  - positionType (attack | midfielder | defense)
   *  - nationality (id numérico)
   *  - team (id numérico)
   *  - league (nombre parcial)
   *  - gender (0 = masculino, 1 = femenino)
   *  - minRating, maxRating
   *  - sortBy, sortOrder (asc | desc)
   */
  @Get()
  findAll(@Query() query: Record<string, string>) {
    const filters: PlayerFilters = {
      page: query.page ? parseInt(query.page) : 1,
      limit: query.limit ? Math.min(parseInt(query.limit), 100) : 20,
      search: query.search,
      position: query.position,
      positionType: query.positionType,
      nationality: query.nationality ? parseInt(query.nationality) : undefined,
      team: query.team ? parseInt(query.team) : undefined,
      league: query.league,
      gender: query.gender !== undefined ? parseInt(query.gender) : undefined,
      minRating: query.minRating ? parseInt(query.minRating) : undefined,
      maxRating: query.maxRating ? parseInt(query.maxRating) : undefined,
      sortBy: query.sortBy ?? 'rank',
      sortOrder: (query.sortOrder as 'asc' | 'desc') ?? 'asc',
    };
    return this.playersService.findAll(filters);
  }

  /**
   * GET /players/filters
   * Devuelve los valores disponibles para los filtros del frontend
   */
  @Get('filters')
  getFilterOptions() {
    return this.playersService.getFilterOptions();
  }

  /**
   * GET /players/sync/status
   * Estado actual de la sincronización
   */
  @Get('sync/status')
  getSyncStatus() {
    return this.playersService.getSyncStatus();
  }

  /**
   * POST /players/sync
   * Inicia la sincronización manual de jugadores desde la API de EA
   */
  @Post('sync')
  @HttpCode(HttpStatus.ACCEPTED)
  async syncPlayers() {
    // Lanzar en background sin bloquear la respuesta
    void this.playersService.syncPlayers();
    return {
      message:
        'Sincronización iniciada en background. Usa GET /players/sync/status para seguir el progreso.',
    };
  }

  /**
   * GET /players/:id
   * Detalle de un jugador por su ID de EA
   */
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const player = await this.playersService.findOne(id);
    if (!player) {
      throw new NotFoundException(`Jugador con ID ${id} no encontrado.`);
    }
    return player;
  }
}
