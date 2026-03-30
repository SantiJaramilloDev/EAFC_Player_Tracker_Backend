import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DreamTeamController } from './dream-team.controller';
import { DreamTeamService } from './dream-team.service';
import { DreamTeam, DreamTeamSchema } from './schemas/dream-team.schema';
import { PlayersModule } from '../players/players.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DreamTeam.name, schema: DreamTeamSchema },
    ]),
    PlayersModule, // necesario para inyectar PlayersService
  ],
  controllers: [DreamTeamController],
  providers: [DreamTeamService],
})
export class DreamTeamModule {}
