import { Request, Response } from 'express';
import { validate } from '../../../core/middleware/validate';
import { Endpoint } from '../../../core/router';
import { loginBodySchema } from '../constants';
import { loginUser } from '../service';

export const loginHandler = async (req: Request, res: Response): Promise<void> => {
    const { identifier, password } = req.body as { identifier: string; password: string };
    const result = await loginUser(identifier, password);
    res.json({ data: result });
};

export const endpoint: Endpoint = {
    config: {
        method: 'POST',
        path: '/auth/login',
        middlewares: [validate(loginBodySchema)],
    },
    handler: loginHandler,
};
