import { Module, forwardRef } from '@nestjs/common';
import { CampaignService } from './campaign.service';
import { CampaignController } from './campaign.controller';
import { GoPhishModule } from '../gophish/gophish.module';

@Module({
    imports: [forwardRef(() => GoPhishModule)],
    controllers: [CampaignController],
    providers: [CampaignService],
    exports: [CampaignService],
})
export class CampaignModule { }
