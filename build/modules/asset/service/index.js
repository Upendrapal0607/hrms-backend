"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAssetService = exports.seedDefaultAssets = void 0;
const crud_1 = require("./crud");
Object.defineProperty(exports, "seedDefaultAssets", { enumerable: true, get: function () { return crud_1.seedDefaultAssets; } });
const useAssetService = () => ({
    assetSrv: {
        listAssets: crud_1.listAssets,
        getMyAssetsData: crud_1.getMyAssetsData,
        createAsset: crud_1.createAsset,
        updateAsset: crud_1.updateAsset,
        assignAsset: crud_1.assignAsset,
        returnAsset: crud_1.returnAsset,
        requestAsset: crud_1.requestAsset,
        listAssetRequests: crud_1.listAssetRequests,
        decideAssetRequest: crud_1.decideAssetRequest,
    },
});
exports.useAssetService = useAssetService;
//# sourceMappingURL=index.js.map