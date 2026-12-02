"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.holidayBodySchema = exports.COLLECTION = exports.MODEL = void 0;
const zod_1 = require("zod");
exports.MODEL = 'Holiday';
exports.COLLECTION = 'holidays';
exports.holidayBodySchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(1, 'Holiday name is required'),
    holidayDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
    type: zod_1.z.enum(['NATIONAL', 'REGIONAL', 'OPTIONAL']).default('NATIONAL'),
    isPublished: zod_1.z.boolean().default(true),
});
//# sourceMappingURL=constants.js.map