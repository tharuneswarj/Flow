'use client';

import { useAppStore } from '@/store';
import { Loader2, Upload } from 'lucide-react';
import { useState, useCallback } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';

export function FileUploader() {
    const setOriginalMesh = useAppStore((state) => state.setOriginalMesh);
    const setFile = useAppStore((state) => state.setFile);
    const [loading, setLoading] = useState(false);

    const handleFile = useCallback(async (file: File) => {
        if (!file) return;

        setLoading(true);
        setFile(file);

        try {
            const url = URL.createObjectURL(file);
            const extension = file.name.split('.').pop()?.toLowerCase();

            let geometry: THREE.BufferGeometry | null = null;

            if (extension === 'stl') {
                const loader = new STLLoader();
                geometry = await loader.loadAsync(url);
            } else if (extension === 'obj') {
                const loader = new OBJLoader();
                const group = await loader.loadAsync(url);
                // Extract first mesh
                group.traverse((child) => {
                    if ((child as THREE.Mesh).isMesh && !geometry) {
                        geometry = (child as THREE.Mesh).geometry;
                    }
                });
            } else if (extension === 'gltf' || extension === 'glb') {
                const loader = new GLTFLoader();
                const gltf = await loader.loadAsync(url);
                gltf.scene.traverse((child) => {
                    if ((child as THREE.Mesh).isMesh && !geometry) {
                        geometry = (child as THREE.Mesh).geometry;
                    }
                });
            }

            if (geometry) {
                // Optimize geometry
                // @ts-ignore
                geometry.center();
                // @ts-ignore
                geometry.computeVertexNormals();

                const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial());
                setOriginalMesh(mesh);
            } else {
                alert('No valid geometry found in file.');
            }

        } catch (err) {
            console.error(err);
            alert('Error loading file');
        } finally {
            setLoading(false);
        }
    }, [setOriginalMesh, setFile]);

    return (
        <div className="p-8 border-2 border-dashed border-waves-blue/10 rounded-xl hover:border-waves-blue/30 hover:bg-waves-blue/5 transition-all text-center cursor-pointer relative bg-white/50 group"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files[0];
                handleFile(file);
            }}
        >
            <input
                type="file"
                accept=".stl,.obj,.glb,.gltf"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={(e) => e.target.files && handleFile(e.target.files[0])}
            />

            <div className="flex flex-col items-center gap-3 text-neutral-400 group-hover:text-waves-blue transition-colors">
                {loading ? (
                    <Loader2 className="animate-spin w-10 h-10 text-waves-orange" />
                ) : (
                    <div className="p-3 bg-waves-blue/5 rounded-full ring-1 ring-waves-blue/10 group-hover:scale-110 transition-transform">
                        <Upload className="w-6 h-6" />
                    </div>
                )}
                <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium text-waves-dark">
                        {loading ? 'Processing Geometry...' : 'Click or Drop 3D Model'}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-neutral-400">STL · OBJ · GLB</span>
                </div>
            </div>
        </div>
    );
}
