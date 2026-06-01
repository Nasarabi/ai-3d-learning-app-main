# 3D Models Directory

This folder contains static 3D model files (GLB/GLTF format) for use across the application.

## Structure

```
public/
├── models/
│   ├── biology/
│   └── space/
```

## Usage

Models in the `public` folder are served at the root URL path.

### Loading Models

To load a GLB model in your components:

```tsx
import { useGLTF } from '@react-three/drei';

function Model() {
  const { scene } = useGLTF('/models/biology/heart.glb');
  return <primitive object={scene} />;
}
```

### Preloading

For better performance, preload models:

```tsx
useGLTF.preload('/models/space/planet.glb');
```

## Adding New Models

1. Place your `.glb` or `.gltf` files in the appropriate subfolder
2. Reference them with the path: `/models/[category]/[filename].glb`
3. The files will be automatically served by Vite

## Supported Formats

- `.glb` - Binary glTF (recommended)
- `.gltf` - JSON glTF with separate resources
