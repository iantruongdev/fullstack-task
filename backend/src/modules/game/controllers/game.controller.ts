import { Controller, Post, Body, Put, Param, Get, Query, ParseIntPipe } from "@nestjs/common";
import { ApiOperation, ApiParam, ApiTags } from "@nestjs/swagger";
import { ListGamesDto } from "@/modules/game/dtos/list-game.dto";
import { GameService } from "@/modules/game/services/game.service";
import { CreateGameDto } from "@/modules/game/dtos/create-game.dto";
import { UpdateGameDto } from "@/modules/game/dtos/update-game.dto";
import { ApiBearerAuth } from "@nestjs/swagger";
import { AuthGuard } from "@nestjs/passport";
import { UseGuards } from "@nestjs/common";

@ApiTags('Game')
@Controller('game')
export class GameController {
  constructor(private readonly gameService: GameService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new game' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  create(@Body() createGameDto: CreateGameDto) {
    return this.gameService.create(createGameDto);
  }

  @Put(':id')
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Game id',
    example: 1,
  })
  @ApiOperation({ summary: 'Update a game' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  update(@Param('id', ParseIntPipe) id: number, @Body() updateGameDto: UpdateGameDto) {
    return this.gameService.update(id, updateGameDto);
  }

  @Get()
  @ApiOperation({ summary: 'List game with pagination and filtering' })
  findAll(@Query() query: ListGamesDto) {
    return this.gameService.findAll(query);
  }
}