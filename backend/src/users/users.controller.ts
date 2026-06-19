import { Controller, Get, Param, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UsersService } from './users.service';

@Controller('user')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  me(@Request() req) {
    return this.usersService.findOne(req.user.id);
  }

  @Get('progress')
  progress(@Request() req) {
    return this.usersService.getProgress(req.user.id);
  }

  @Get('badges')
  badges(@Request() req) {
    return this.usersService.getBadges(req.user.id);
  }

  @Get('xp-history')
  xpHistory(@Request() req) {
    return this.usersService.getXpHistory(req.user.id);
  }

  @Get('leaderboard')
  leaderboard() {
    return this.usersService.getLeaderboard();
  }

  @Get(':id/public')
  publicProfile(@Request() req, @Param('id') id: string) {
    return this.usersService.getPublicProfile(+id);
  }
}
