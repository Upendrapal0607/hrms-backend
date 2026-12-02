import { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { BadRequestError, Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useEmployeeService } from '../service';
import { EmployeeBaseArgs, EmployeeServices } from '../types';

const uploadSpreadsheet = (req: Request, resObj: Response, next: NextFunction) => {
    const uploader = multer({
        storage: multer.memoryStorage(),
        limits: { fileSize: 5 * 1024 * 1024 },
    }).single('file');

    uploader(req, resObj, (err: unknown) => {
        if (err) {
            return next(
                new BadRequestError(err instanceof Error ? err.message : 'Invalid file upload', {
                    cause: err,
                    key: 'backend.employee.import.upload-failed',
                }),
            );
        }
        next();
    });
};

export const importEmployeesHandler = async (
    props: Props<EmployeeBaseArgs, EmployeeServices> & { request: { file?: unknown } },
) => {
    const data = await props.services.employeeSrv.importWorkbook(props);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useEmployeeService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        importEmployeesHandler,
    ),
    config: {
        method: 'POST' as const,
        path: '/employees/import',
        middlewares: [uploadSpreadsheet],
    },
};
