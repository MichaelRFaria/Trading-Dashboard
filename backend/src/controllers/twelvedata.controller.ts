import { Body, Controller, Get, Query, UseGuards } from '@nestjs/common';
import { TwelvedataService } from '../services/twelvedata.service';
import { AuthGuard } from '../guards/auth.guard';
import { TwelvedataMarketDataTimeSeriesLookupDto } from '../dto/twelvedata.dto';

@Controller('twelvedata')
export class TwelvedataController {
  constructor(private readonly twelvedataService: TwelvedataService) {}

  // endpoint for getting detailed historical data fora a stock using Twelvedata API
  @UseGuards(AuthGuard)
  @Get('time-series')
  async getPrice(
    @Query()
    twelvedataMarketDataTimeSeriesLookupDto: TwelvedataMarketDataTimeSeriesLookupDto,
  ) {
    return this.twelvedataService.getCachedPrice(
      twelvedataMarketDataTimeSeriesLookupDto,
    );
  }
}
