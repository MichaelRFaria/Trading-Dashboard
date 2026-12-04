import { Controller } from '@nestjs/common';
import { TwelvedataService } from '../services/twelvedata.service';

@Controller('finnhub')
export class TwelvedataController {
  constructor(private readonly twelvedataService: TwelvedataService) {}
}
