export type ProductType = 'LAMP' | 'VASE' | 'WALL_PANEL' | 'BOWL' | 'EXPERIMENTAL';

export interface ProductDef {
    id: ProductType;
    name: string;
    description: string;
    image: string; // Path to placeholder image
    constraints: {
        minHeight: number;
        maxHeight: number;
        vaseModeCompatible: boolean;
    };
}

export type FlowStage = 'PRODUCT' | 'GEOMETRY' | 'PRINTER' | 'PATTERN' | 'VISUALIZE' | 'EXPORT';

export const PRODUCTS: ProductDef[] = [
    {
        id: 'LAMP',
        name: 'Lamp',
        description: 'Cylindrical or revolved forms for lighting.',
        image: '/products/lamp.png',
        constraints: { minHeight: 50, maxHeight: 400, vaseModeCompatible: true }
    },
    {
        id: 'VASE',
        name: 'Vase',
        description: 'Vessels with varying radius and height.',
        image: '/products/vase.png',
        constraints: { minHeight: 50, maxHeight: 400, vaseModeCompatible: true }
    },
    {
        id: 'BOWL',
        name: 'Bowl',
        description: 'Wide, low profile containers.',
        image: '/products/bowl.png',
        constraints: { minHeight: 20, maxHeight: 150, vaseModeCompatible: true }
    },
    {
        id: 'WALL_PANEL',
        name: 'Wall Panel',
        description: 'Flat surfaces with 2.5D textures.',
        image: '/products/panel.png',
        constraints: { minHeight: 1, maxHeight: 50, vaseModeCompatible: false }
    },
    {
        id: 'EXPERIMENTAL',
        name: 'Experimental',
        description: 'Free-form exploration without constraints.',
        image: '/products/experimental.png',
        constraints: { minHeight: 0, maxHeight: 1000, vaseModeCompatible: true }
    }
];
