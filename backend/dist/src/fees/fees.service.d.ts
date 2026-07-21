import { PrismaService } from '../prisma/prisma.service';
import { CommunicationsService } from '../communications/communications.service';
export declare class CreateFeeRecordDto {
    studentId: string;
    month: number;
    year: number;
    amountDue: number;
    dueDate: string;
}
export declare class MarkAsPaidDto {
    amount: number;
    paymentMethod?: string;
    reference?: string;
    notes?: string;
}
export declare class FeesService {
    private prisma;
    private comms;
    constructor(prisma: PrismaService, comms: CommunicationsService);
    createFeeRecord(dto: CreateFeeRecordDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        year: number;
        studentId: string;
        status: import("@prisma/client").$Enums.FeeStatus;
        notes: string | null;
        dueDate: Date;
        month: number;
        amountDue: number;
        amountPaid: number;
        paidAt: Date | null;
        lateFeeAmount: number;
    }>;
    markAsPaid(feeRecordId: string, dto: MarkAsPaidDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        year: number;
        studentId: string;
        status: import("@prisma/client").$Enums.FeeStatus;
        notes: string | null;
        dueDate: Date;
        month: number;
        amountDue: number;
        amountPaid: number;
        paidAt: Date | null;
        lateFeeAmount: number;
    }>;
    getStudentFees(studentId: string): Promise<({
        payments: {
            id: string;
            createdAt: Date;
            notes: string | null;
            paidAt: Date;
            amount: number;
            paymentMethod: string | null;
            reference: string | null;
            feeRecordId: string;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        year: number;
        studentId: string;
        status: import("@prisma/client").$Enums.FeeStatus;
        notes: string | null;
        dueDate: Date;
        month: number;
        amountDue: number;
        amountPaid: number;
        paidAt: Date | null;
        lateFeeAmount: number;
    })[]>;
    getOverdueByInstitute(instituteId: string): Promise<({
        student: {
            firstName: string;
            lastName: string | null;
            phone: string;
            id: string;
            parentPhone: string | null;
        };
        payments: {
            id: string;
            createdAt: Date;
            notes: string | null;
            paidAt: Date;
            amount: number;
            paymentMethod: string | null;
            reference: string | null;
            feeRecordId: string;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        year: number;
        studentId: string;
        status: import("@prisma/client").$Enums.FeeStatus;
        notes: string | null;
        dueDate: Date;
        month: number;
        amountDue: number;
        amountPaid: number;
        paidAt: Date | null;
        lateFeeAmount: number;
    })[]>;
    processDailyFeeReminders(instituteId: string): Promise<{
        reminded: number;
        markedOverdue: number;
        tasksCreated: number;
    }>;
}
