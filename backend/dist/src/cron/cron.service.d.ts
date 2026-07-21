import { PrismaService } from '../prisma/prisma.service';
import { CommunicationsService } from '../communications/communications.service';
export declare class CronService {
    private prisma;
    private comms;
    constructor(prisma: PrismaService, comms: CommunicationsService);
    runDailyFeeReminders(): Promise<void>;
    runWinBackSequences(): Promise<void>;
    private processFeeRemindersForInstitute;
}
