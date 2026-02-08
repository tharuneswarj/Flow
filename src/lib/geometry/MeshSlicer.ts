import * as THREE from 'three';
import { computeBoundsTree, disposeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh';

// Add the extension functions to THREE.BufferGeometry and THREE.Mesh
// @ts-ignore
THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
// @ts-ignore
THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;

export class MeshSlicer {
    mesh: THREE.Mesh;
    bounds: THREE.Box3;

    constructor(mesh: THREE.Mesh) {
        this.mesh = mesh;
        this.mesh.updateMatrixWorld();
        this.bounds = new THREE.Box3().setFromObject(this.mesh);

        // Ensure geometry has bounds tree for fast raycasting
        if (!this.mesh.geometry.boundsTree) {
            // @ts-ignore
            this.mesh.geometry.computeBoundsTree();
        }
    }

    slice(layerHeight: number): THREE.Vector3[][] {
        const contours: THREE.Vector3[][] = [];
        if (!this.mesh.geometry.boundingBox) this.mesh.geometry.computeBoundingBox();
        const bounds = this.mesh.geometry.boundingBox!;
        const minY = bounds.min.y;
        const maxY = bounds.max.y;

        // Iterate Y levels (Height)
        for (let y = minY + layerHeight; y < maxY; y += layerHeight) {
            // 1. Get raw segments at height Y
            const segments = MeshSlicer.sliceGeometryAtY(this.mesh.geometry, y, this.mesh.matrixWorld);

            // 2. Chain segments into loops
            const layerContours = MeshSlicer.organizeSegments(segments);

            contours.push(...layerContours);
        }
        return contours;
    }

    // Organizes segments logic remains mostly same
    private static organizeSegments(segments: THREE.Line3[]): THREE.Vector3[][] {
        const contours: THREE.Vector3[][] = [];
        if (segments.length === 0) return contours;

        const pool = [...segments];
        const EPSILON = 0.001;

        while (pool.length > 0) {
            const polyline: THREE.Vector3[] = [];
            let currentSegment = pool.pop()!;

            polyline.push(currentSegment.start.clone());
            polyline.push(currentSegment.end.clone());

            let tail = currentSegment.end;

            let active = true;
            while (active) {
                active = false;
                for (let i = 0; i < pool.length; i++) {
                    const seg = pool[i];
                    if (seg.start.distanceTo(tail) < EPSILON) {
                        polyline.push(seg.end.clone());
                        tail = seg.end;
                        pool.splice(i, 1);
                        active = true;
                        break;
                    }
                    else if (seg.end.distanceTo(tail) < EPSILON) {
                        polyline.push(seg.start.clone());
                        tail = seg.start;
                        pool.splice(i, 1);
                        active = true;
                        break;
                    }
                }
            }
            contours.push(polyline);
        }
        return contours;
    }

    // Helper to slice a geometry at a specific Y height
    public static sliceGeometryAtY(geometry: THREE.BufferGeometry, y: number, matrixWorld: THREE.Matrix4): THREE.Line3[] {
        const lines: THREE.Line3[] = [];
        const posAttr = geometry.attributes.position;
        const indexAttr = geometry.index;

        if (!posAttr) return lines;

        const p1 = new THREE.Vector3();
        const p2 = new THREE.Vector3();
        const p3 = new THREE.Vector3();

        const count = indexAttr ? indexAttr.count : posAttr.count;

        for (let i = 0; i < count; i += 3) {
            if (indexAttr) {
                p1.fromBufferAttribute(posAttr, indexAttr.getX(i));
                p2.fromBufferAttribute(posAttr, indexAttr.getY(i));
                p3.fromBufferAttribute(posAttr, indexAttr.getZ(i));
            } else {
                p1.fromBufferAttribute(posAttr, i);
                p2.fromBufferAttribute(posAttr, i + 1);
                p3.fromBufferAttribute(posAttr, i + 2);
            }

            p1.applyMatrix4(matrixWorld);
            p2.applyMatrix4(matrixWorld);
            p3.applyMatrix4(matrixWorld);

            const segments: THREE.Vector3[] = [];

            MeshSlicer.intersectSegmentPlaneY(p1, p2, y, segments);
            MeshSlicer.intersectSegmentPlaneY(p2, p3, y, segments);
            MeshSlicer.intersectSegmentPlaneY(p3, p1, y, segments);

            if (segments.length === 2) {
                lines.push(new THREE.Line3(segments[0], segments[1]));
            }
        }

        return lines;
    }

    private static intersectSegmentPlaneY(p1: THREE.Vector3, p2: THREE.Vector3, y: number, resultPoints: THREE.Vector3[]) {
        if ((p1.y > y && p2.y > y) || (p1.y < y && p2.y < y)) return;

        if (p1.y === y) return;
        if (p2.y === y) return;

        // Linear interpolation
        const t = (y - p1.y) / (p2.y - p1.y);

        if (t >= 0 && t <= 1) {
            const intersection = new THREE.Vector3().lerpVectors(p1, p2, t);
            resultPoints.push(intersection);
        }
    }
}
