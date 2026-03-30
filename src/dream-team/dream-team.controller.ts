import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { DreamTeamService } from './dream-team.service';
import { CreateDreamTeamDto } from './dto/create-dream-team.dto';
import {
  AssignPlayerDto,
  UpdateDreamTeamDto,
} from './dto/update-dream-team.dto';

@Controller('dream-teams')
export class DreamTeamController {
  constructor(private readonly dreamTeamService: DreamTeamService) {}

  /**
   * GET /dream-teams/formations
   * Devuelve las 5 formaciones disponibles con sus slots
   */
  @Get('formations')
  getFormations() {
    return this.dreamTeamService.getFormations();
  }

  /**
   * GET /dream-teams
   * Lista todos los dream teams guardados
   */
  @Get()
  findAll() {
    return this.dreamTeamService.findAll();
  }

  /**
   * GET /dream-teams/:id
   * Obtiene un dream team con todos sus slots y jugadores asignados
   */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.dreamTeamService.findOne(id);
  }

  /**
   * POST /dream-teams
   * Crea un nuevo dream team con la formación indicada
   * Body: { name: string, formation: "4-3-3" | "4-4-2" | "3-5-2" | "4-2-3-1" | "5-3-2" }
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateDreamTeamDto) {
    return this.dreamTeamService.create(dto);
  }

  /**
   * PATCH /dream-teams/:id/slots
   * Asigna un jugador a un slot específico (o lo limpia si playerId es null)
   * Body: { slotIndex: number, playerId: number | null }
   */
  @Patch(':id/slots')
  assignPlayer(@Param('id') id: string, @Body() dto: AssignPlayerDto) {
    return this.dreamTeamService.assignPlayer(id, dto);
  }

  /**
   * PATCH /dream-teams/:id
   * Actualiza el nombre del dream team
   * Body: { name: string }
   */
  @Patch(':id')
  updateName(@Param('id') id: string, @Body() dto: UpdateDreamTeamDto) {
    return this.dreamTeamService.updateName(id, dto);
  }

  /**
   * DELETE /dream-teams/:id/slots
   * Limpia todos los jugadores asignados (resetea los slots)
   */
  @Delete(':id/slots')
  clearSlots(@Param('id') id: string) {
    return this.dreamTeamService.clearSlots(id);
  }

  /**
   * DELETE /dream-teams/:id
   * Elimina un dream team
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id') id: string) {
    return this.dreamTeamService.remove(id);
  }
}
