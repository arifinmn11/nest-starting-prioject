"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaginationUtil = void 0;
class PaginationUtil {
    static getSkipTake(page = 1, limit = 10) {
        const skip = (page - 1) * limit;
        const take = limit;
        return { skip, take };
    }
    static buildMeta(total, page, limit) {
        return {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    static buildResult(data, total, page, limit) {
        return {
            data,
            meta: this.buildMeta(total, page, limit),
        };
    }
}
exports.PaginationUtil = PaginationUtil;
//# sourceMappingURL=pagination.util.js.map