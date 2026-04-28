import { AuthUser } from '../types';
export interface MapCellRow {
    h3_id: string;
    region: string;
    risk?: number;
    impact?: number;
    priority?: number;
    coverage?: number;
    geom?: unknown;
}
export interface GeoJSONFeature {
    type: 'Feature';
    geometry: {
        type: string;
        coordinates: number[] | number[][];
    };
    properties: Record<string, unknown>;
}
export interface GeoJSONFeatureCollection {
    type: 'FeatureCollection';
    features: GeoJSONFeature[];
}
export type TimeWindow = 'daily' | 'weekly' | 'monthly';
export declare function getMapCells(user: AuthUser, bbox: [number, number, number, number], window: TimeWindow, _resolution?: number, layer?: string): Promise<GeoJSONFeatureCollection>;
//# sourceMappingURL=mapService.d.ts.map