import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';

const CargoBox = ({ position, color }) => {
  const meshRef = useRef();

  // 根据货物颜色确定绳索颜色
  const getRopeColor = (cargoColor) => {
    if (cargoColor === '#00C853') return '#FFFFFF';
    if (cargoColor === '#FFD54F') return '#8B4513';
    if (cargoColor === '#795548') return '#D7CCC8';
    if (cargoColor === '#039BE5') return '#FFFFFF';
    return '#8B4513';
  };

  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.getElapsedTime();
      meshRef.current.position.y = position[1] + Math.sin(time * 1.2) * 0.08;
      meshRef.current.rotation.y = time * 0.3;
      meshRef.current.rotation.x = Math.sin(time * 0.6) * 0.08;
    }
  });

  const handleClick = () => {
    if (meshRef.current) {
      gsap.to(meshRef.current.scale, {
        x: 1.4,
        y: 1.4,
        z: 1.4,
        duration: 0.2,
        yoyo: true,
        repeat: 1,
      });
    }
  };

  const ropeColor = getRopeColor(color);

  return (
    <group ref={meshRef} position={position} onClick={handleClick}>
      {/* 主箱体 */}
      <mesh castShadow>
        <boxGeometry args={[0.5, 0.6, 0.5]} />
        <meshStandardMaterial
          color={color}
          roughness={0.8}
          metalness={0.1}
        />
      </mesh>

      {/* 木板边框 */}
      {[...Array(4)].map((_, i) => {
        const angle = (i * Math.PI) / 2;
        return (
          <mesh
            key={i}
            castShadow
            position={[
              Math.sin(angle) * 0.26,
              0,
              Math.cos(angle) * 0.26
            ]}
            rotation={[0, angle, 0]}
          >
            <boxGeometry args={[0.52, 0.62, 0.03]} />
            <meshStandardMaterial color="#5D4037" />
          </mesh>
        );
      })}

      {/* 水平绳索装饰 - 上方 */}
      <mesh castShadow position={[0, 0.18, 0]}>
        <torusGeometry args={[0.32, 0.015, 8, 32]} />
        <meshStandardMaterial color={ropeColor} />
      </mesh>

      {/* 水平绳索装饰 - 下方 */}
      <mesh castShadow position={[0, -0.18, 0]}>
        <torusGeometry args={[0.32, 0.015, 8, 32]} />
        <meshStandardMaterial color={ropeColor} />
      </mesh>

      {/* 绳索结 */}
      {[
        [0, 0.18, 0.33],
        [0, -0.18, 0.33],
        [0, 0.18, -0.33],
        [0, -0.18, -0.33]
      ].map((pos, i) => (
        <mesh key={i} castShadow position={pos}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshStandardMaterial color={ropeColor} />
        </mesh>
      ))}

      {/* 货物标识 - 顶部小标签 */}
      <mesh castShadow position={[0, 0.31, 0]}>
        <boxGeometry args={[0.2, 0.02, 0.2]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
};

export default CargoBox;