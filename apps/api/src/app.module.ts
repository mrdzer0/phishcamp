import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './infrastructure/database/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { OrganizationModule } from './modules/organization/organization.module';
import { CampaignModule } from './modules/campaign/campaign.module';
import { TemplateModule } from './modules/template/template.module';
import { TargetModule } from './modules/target/target.module';
import { DomainModule } from './modules/domain/domain.module';
import { SmtpModule } from './modules/smtp/smtp.module';
import { GoPhishModule } from './modules/gophish/gophish.module';
import { HealthController } from './health.controller';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
        }),
        PrismaModule,
        AuthModule,
        OrganizationModule,
        CampaignModule,
        TemplateModule,
        TargetModule,
        DomainModule,
        SmtpModule,
        GoPhishModule,
    ],
    controllers: [HealthController],
})
export class AppModule { }
