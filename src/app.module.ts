import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { PlayersModule } from './players/players.module';
import { DreamTeamModule } from './dream-team/dream-team.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    MongooseModule.forRoot(process.env.MONGO_URL as string),
    PlayersModule,
    DreamTeamModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
