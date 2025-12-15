import { Module, forwardRef } from '@nestjs/common';
import { GoPhishService } from './gophish.service';
import { GoPhishController } from './gophish.controller';

@Module({
    controllers: [GoPhishController],
    providers: [GoPhishService],
    exports: [GoPhishService],
})
export class GoPhishModule { }
