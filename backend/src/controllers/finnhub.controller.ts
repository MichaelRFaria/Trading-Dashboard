import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  FinnhubPriceLookupDto,
  FinnhubSymbolLookupDto,
} from '../dto/finnhub.dto';
import { FinnhubService } from '../services/finnhub.service';
import { AuthGuard } from '../guards/auth.guard';

// rate limit: 60 API calls per minute (up to 30 calls per second)
@Controller('finnhub')
export class FinnhubController {
  constructor(private readonly finnHubService: FinnhubService) {}

  // endpoint for performing a basic information lookup on a stock using Finnhub API
  @UseGuards(AuthGuard)
  @Get('symbol-lookup')
  async symbolLookup(@Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto) {
    return this.finnHubService.symbolLookup(finnHubSymbolLookupDto);
  }

  // endpoint for getting the latest analyst recommendation trends for a company using Finnhub API
  @UseGuards(AuthGuard)
  @Get('analyst-recommendations')
  async analystRecommendations(
    @Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto,
  ) {
    return this.finnHubService.analystRecommendations(finnHubSymbolLookupDto);
  }

  // endpoint for getting the historical (1 month) and coming earnings release for a company using Finnhub API
  @UseGuards(AuthGuard)
  @Get('earnings-calendar')
  async earningsCalendar(
    @Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto,
  ) {
    return this.finnHubService.earningsCalendar(finnHubSymbolLookupDto);
  }

  // endpoint for getting the historical (4 quarters) eps surprises for a company using Finnhub API
  @UseGuards(AuthGuard)
  @Get('eps-surprises')
  async earningsSurprises(
    @Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto,
  ) {
    return this.finnHubService.earningsSurprises(finnHubSymbolLookupDto);
  }

  // endpoint for getting the insider sentiment (Monthly Share Purchase Ratio (MSPR)) for a company using Finnhub API
  @UseGuards(AuthGuard)
  @Get('insider-sentiment')
  async insiderSentiment(
    @Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto,
  ) {
    return this.finnHubService.insiderSentiment(finnHubSymbolLookupDto);
  }

  // endpoint for getting insider transactions for a company using Finnhub API
  @UseGuards(AuthGuard)
  @Get('insider-transactions')
  async insiderTransactions(
    @Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto,
  ) {
    return this.finnHubService.insiderTransactions(finnHubSymbolLookupDto);
  }

  // endpoint for getting company filings using Finnhub API
  @UseGuards(AuthGuard)
  @Get('filings')
  async filings(@Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto) {
    return this.finnHubService.filings(finnHubSymbolLookupDto);
  }

  // endpoint for getting reported company financials using Finnhub API
  @UseGuards(AuthGuard)
  @Get('financials-reported')
  async financialsReported(
    @Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto,
  ) {
    return this.finnHubService.financialsReported(finnHubSymbolLookupDto);
  }

  // endpoint for getting company basic financial metrics using Finnhub API
  @UseGuards(AuthGuard)
  @Get('company-basic-financials')
  async companyBasicFinancials(
    @Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto,
  ) {
    return this.finnHubService.companyBasicFinancials(finnHubSymbolLookupDto);
  }

  // endpoint for getting peer company symbols using Finnhub API
  @UseGuards(AuthGuard)
  @Get('company-peers')
  async companyPeers(@Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto) {
    return this.finnHubService.companyPeers(finnHubSymbolLookupDto);
  }

  // endpoint for getting company news using Finnhub API
  @UseGuards(AuthGuard)
  @Get('company-news')
  async companyNews(@Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto) {
    return this.finnHubService.companyNews(finnHubSymbolLookupDto);
  }

  // endpoint for getting a company's profile using Finnhub API
  @UseGuards(AuthGuard)
  @Get('company-profile')
  async companyProfile(
    @Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto,
  ) {
    return this.finnHubService.companyProfile(finnHubSymbolLookupDto);
  }

  // endpoint for getting senate lobbying disclosures using Finnhub API
  @UseGuards(AuthGuard)
  @Get('stock-lobbying')
  async stockLobbying(@Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto) {
    return this.finnHubService.stockLobbying(finnHubSymbolLookupDto);
  }

  // endpoint for getting government contract data using Finnhub API
  @UseGuards(AuthGuard)
  @Get('stock-usa-spending')
  async stockUsaSpending(
    @Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto,
  ) {
    return this.finnHubService.stockUsaSpending(finnHubSymbolLookupDto);
  }

  // endpoint for getting USPTO patent data using Finnhub API
  @UseGuards(AuthGuard)
  @Get('stock-uspto-patent')
  async stockUsptoPatent(
    @Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto,
  ) {
    return this.finnHubService.stockUsptoPatent(finnHubSymbolLookupDto);
  }

  // endpoint for getting the recent and upcoming IPOs using Finnhub API
  @UseGuards(AuthGuard)
  @Get('ipo-calendar')
  async ipoCalendar() {
    return this.finnHubService.ipoCalendar();
  }

  // endpoint for getting general market news using Finnhub API
  @UseGuards(AuthGuard)
  @Get('market-news')
  async marketNews() {
    return this.finnHubService.marketNews();
  }

  // endpoint for getting US market holidays using Finnhub API
  @UseGuards(AuthGuard)
  @Get('market-holiday')
  async marketHoliday() {
    return this.finnHubService.marketHoliday();
  }

  // endpoint for getting US market status using Finnhub API
  @UseGuards(AuthGuard)
  @Get('market-status')
  async marketStatus() {
    return this.finnHubService.marketStatus({ exchange: 'US' });
  }

  // endpoint for getting the price of a stock using Finnhub API
  @UseGuards(AuthGuard)
  @Get('price')
  async getPrice(@Query() finnhubPriceLookupDto: FinnhubPriceLookupDto) {
    return this.finnHubService.getCachedPrice(finnhubPriceLookupDto);
  }
}
