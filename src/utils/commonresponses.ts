export type ApiResponse<T> = {
    message?: string;
    data?: T;
    meta?: {
        page: number;
        limit: number;
        total: number;
    };
};
