import { MongoClient } from '../../core/database/client';
import { AuthContextUser } from '../../core/hooks';
import { Props } from '../../lib/core';

export interface PortalBaseArgs {
    user: AuthContextUser;
}

export interface PortalSearchArgs extends PortalBaseArgs {
    q?: string;
}

export interface PortalServices {
    db: MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    portalSrv: {
        getAdminSummary: (p: Props<PortalBaseArgs, PortalServices>) => Promise<unknown>;
        getEmployeeSummary: (p: Props<PortalBaseArgs, PortalServices>) => Promise<unknown>;
        getTeamSummary: (p: Props<PortalBaseArgs, PortalServices>) => Promise<unknown>;
        globalSearch: (p: Props<PortalSearchArgs, PortalServices>) => Promise<unknown>;
    };
}
