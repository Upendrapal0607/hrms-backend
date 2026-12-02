import { Document } from 'mongoose';
import { MongoClient } from '../../core/database/client';
import { AuthContextUser } from '../../core/hooks';
import { Props } from '../../lib/core';

export type HolidayType = 'NATIONAL' | 'REGIONAL' | 'OPTIONAL';

export interface HolidayDocument extends Document {
    name: string;
    holidayDate: string;
    type: HolidayType;
    isPublished: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface HolidayBaseArgs {
    user: AuthContextUser;
}

export interface CreateHolidayArgs extends HolidayBaseArgs {
    name: string;
    holidayDate: string;
    type: HolidayType;
    isPublished: boolean;
}

export interface UpdateHolidayArgs extends HolidayBaseArgs {
    id: string;
    name?: string;
    holidayDate?: string;
    type?: HolidayType;
    isPublished?: boolean;
}

export interface DeleteHolidayArgs extends HolidayBaseArgs {
    id: string;
}

export interface HolidayServices {
    db: MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    holidaySrv: {
        listHolidays: (props: Props<HolidayBaseArgs, HolidayServices>) => Promise<HolidayDocument[]>;
        createHoliday: (props: Props<CreateHolidayArgs, HolidayServices>) => Promise<HolidayDocument>;
        updateHoliday: (props: Props<UpdateHolidayArgs, HolidayServices>) => Promise<HolidayDocument>;
        deleteHoliday: (props: Props<DeleteHolidayArgs, HolidayServices>) => Promise<{ deleted: boolean }>;
    };
}
