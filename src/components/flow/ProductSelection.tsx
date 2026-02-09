import React, { useState } from 'react';
import { PRODUCTS, ProductType } from '@/types/flow';
import { useAppStore } from '@/store';
import { Lightbulb, Coffee, Circle, Square, Sparkles, Grid, List } from 'lucide-react';

const ProductIcon = ({ type, className }: { type: ProductType; className?: string }) => {
    switch (type) {
        case 'LAMP': return <Lightbulb className={className} />;
        case 'VASE': return <Coffee className={className} />;
        case 'BOWL': return <Circle className={className} />;
        case 'WALL_PANEL': return <Square className={className} />;
        case 'EXPERIMENTAL': return <Sparkles className={className} />;
        default: return <Sparkles className={className} />;
    }
};

export const ProductSelection = () => {
    const setProduct = useAppStore((state) => state.setProduct);
    const [viewMode, setViewMode] = useState<'GRID' | 'LIST'>('GRID');

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-50 p-8 text-neutral-900 transition-colors duration-500">
            <div className="max-w-5xl w-full space-y-8">
                <header className="text-center space-y-4 relative">
                    <h1 className="text-4xl md:text-5xl font-light tracking-tight text-neutral-900">
                        What are you designing?
                    </h1>
                    <p className="text-lg text-neutral-500 font-light">
                        Select a starting point for your fabrication process.
                    </p>

                    <div className="absolute right-0 top-0 hidden md:flex items-center space-x-2 bg-white rounded-lg border border-neutral-200 p-1">
                        <button
                            onClick={() => setViewMode('GRID')}
                            className={`p-2 rounded-md transition-colors ${viewMode === 'GRID' ? 'bg-neutral-100 text-neutral-900' : 'text-neutral-400 hover:text-neutral-600'}`}
                        >
                            <Grid size={20} />
                        </button>
                        <button
                            onClick={() => setViewMode('LIST')}
                            className={`p-2 rounded-md transition-colors ${viewMode === 'LIST' ? 'bg-neutral-100 text-neutral-900' : 'text-neutral-400 hover:text-neutral-600'}`}
                        >
                            <List size={20} />
                        </button>
                    </div>
                </header>

                {viewMode === 'GRID' ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        {PRODUCTS.map((product) => (
                            <button
                                key={product.id}
                                onClick={() => setProduct(product.id)}
                                className="group relative flex flex-col items-center p-8 bg-white rounded-2xl border border-neutral-200 hover:border-neutral-400 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-left"
                            >
                                <div className="mb-6 p-6 bg-neutral-50 rounded-full group-hover:bg-neutral-100 transition-colors text-neutral-400 group-hover:text-black">
                                    <ProductIcon type={product.id} className="w-10 h-10" />
                                </div>
                                <h3 className="text-xl font-medium text-neutral-900 mb-2">
                                    {product.name}
                                </h3>
                                <p className="text-sm text-neutral-500 text-center leading-relaxed">
                                    {product.description}
                                </p>
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="max-w-xl mx-auto space-y-2 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        {PRODUCTS.map((product) => (
                            <button
                                key={product.id}
                                onClick={() => setProduct(product.id)}
                                className="w-full flex items-center p-4 bg-white rounded-xl border border-neutral-200 hover:border-neutral-400 hover:shadow-md transition-all duration-200 text-left group"
                            >
                                <div className="p-3 bg-neutral-50 rounded-lg group-hover:bg-neutral-100 transition-colors text-neutral-400 group-hover:text-black mr-4">
                                    <ProductIcon type={product.id} className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="font-medium text-neutral-900">{product.name}</h3>
                                    <p className="text-xs text-neutral-500">{product.description}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
