/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request as ExpressRequest, Response as ExpressResponse, NextFunction } from 'express';

export type Framework = {
    req: ExpressRequest;
    res: ExpressResponse;
    next: NextFunction;
};

export interface Request {
    url: string;
    path: string;
    file?: any;
    files?: any;
    method: string;
    ip: string;
    startedAt: number;
    protocol: string;
    headers: Record<string, any>;
    cookies?: Record<string, string>;
    body: Record<string, any> | any[] | string | null;
    query: Record<string, any>;
    params: Record<string, any>;
}

export type Services = Record<string, any>;
export type Args = Record<string, any>;

export interface Props<TArgs extends Args = Args, TServices extends Services = Services> {
    framework: Framework;
    request: Request;
    services: TServices;
    args: TArgs;
    response?: Response;
}

export type NextFunc<TProps extends Props = Props> = (props: TProps) => Promise<any> | any;

export interface CookieSpec {
    name: string;
    value: string;
    options?: Record<string, any>;
}

export interface BinaryPayload {
    buffer: Buffer;
    contentType: string;
    filename: string;
}

export interface Response {
    type: '@response';
    status: number;
    headers: Record<string, string>;
    cookies?: CookieSpec[];
    body: Record<string, any>;
    binary?: BinaryPayload;
}
