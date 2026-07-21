import { FeesService, CreateFeeRecordDto, MarkAsPaidDto } from './fees.service';
export declare class FeesController {
    private feesService;
    constructor(feesService: FeesService);
    create(dto: CreateFeeRecordDto): Promise<{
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
    getOverdue(user: any): Promise<({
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
    markAsPaid(id: string, dto: MarkAsPaidDto): Promise<{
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
}
