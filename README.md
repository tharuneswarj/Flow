# Vase Mode G-code Generator

A modern, web-based tool to generate custom G-code for vase-mode 3D prints. Transform standard 3D models into artistic, continuous-path prints with custom wave and zigzag patterns.

![Vase Mode Generator Screenshot](public/screenshot.png)

## Features

-   **3D Model Support**: Drag & drop `.stl`, `.obj`, and `.glb/.gltf` files.
-   **Interactive Viewer**: Real-time 3D preview of your model and the generated G-code path.
-   **Custom Patterns**: Apply artistic modifiers to your vase mode prints:
    -   **Sine Wave**: Smooth, rippling textures.
    -   **Zigzag**: Sharp, angular geometric patterns.
    -   **Noise**: Organic, randomized surface details.
-   **Slicing Engine**: Built-in slicer running via Next.js API routes (server-side).
-   **G-code Export**: Fully customizable printer settings (Bed Size, Nozzle Diameter, Layer Height, Temperatures).

## Tech Stack

-   **Framework**: [Next.js 15](https://nextjs.org/) (App Directory)
-   **Language**: TypeScript
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **3D Graphics**:
    -   [Three.js](https://threejs.org/)
    -   [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber)
    -   [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) (High-performance geometry processing)
-   **State Management**: [Zustand](https://github.com/pmndrs/zustand)
-   **Icons**: [Lucide React](https://lucide.dev/)

## Getting Started

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/tharuneswarj/Flow.git
    cd Flow
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Run the development server**:
    ```bash
    npm run dev
    ```

4.  **Open the app**:
    Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

## Usage Guide

1.  **Upload**: Drop your 3D model file (`.stl` or `.obj` recommended) into the upload zone.
2.  **Configure Printer**: Set your bed dimensions in the sidebar.
3.  **Slice Settings**: Adjust layer height (e.g., 0.2mm) and nozzle size.
4.  **Add Pattern**: Choose a pattern type (Wave, Zigzag) and adjust amplitude/frequency sliders.
5.  **Generate**: Click "Generate G-Code" to process the model.
6.  **Preview & Download**: Use the layer slider to inspect the toolpath, then click "Download G-Code".

## License

MIT License. Feel free to use and modify for your own projects.
