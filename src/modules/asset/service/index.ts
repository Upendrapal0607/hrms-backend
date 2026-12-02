import {
    assignAsset,
    createAsset,
    decideAssetRequest,
    getMyAssetsData,
    listAssetRequests,
    listAssets,
    requestAsset,
    returnAsset,
    seedDefaultAssets,
    updateAsset,
} from './crud';

export { seedDefaultAssets };

export const useAssetService = () => ({
    assetSrv: {
        listAssets,
        getMyAssetsData,
        createAsset,
        updateAsset,
        assignAsset,
        returnAsset,
        requestAsset,
        listAssetRequests,
        decideAssetRequest,
    },
});
