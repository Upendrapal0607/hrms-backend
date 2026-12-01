import { registerModel } from '../core/database';
import auditSchema from './audit/schema';
import userSchema from './user/schema';

export default function registerModels(): void {
    registerModel(userSchema.model, userSchema.schema);
    registerModel(auditSchema.model, auditSchema.schema);
}
