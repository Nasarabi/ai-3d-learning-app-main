import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";

function Model({ path }: { path: string }) {
  const { scene } = useGLTF(path);
  return <primitive object={scene} scale={1.5} />;
}

export default function ModelViewer({ path }: { path: string }) {
  return (
    <div style={{ width: "100%", height: "500px" }}>
      <Canvas camera={{ position: [0, 0, 5] }}>
        <ambientLight intensity={2} />
        <directionalLight position={[2, 2, 2]} />

        <Model path={path} />

        <OrbitControls
          enableZoom={true}
          enablePan={true}
          autoRotate={true}
        />
      </Canvas>
    </div>
  );
}