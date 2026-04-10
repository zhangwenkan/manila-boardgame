import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import gsap from 'gsap';

const Port3D = ({ port, position, index }) => {
  const groupRef = useRef();

  const handleClick = () => {
    if (groupRef.current) {
      gsap.to(groupRef.current.scale, {
        x: 1.2,
        y: 1.2,
        z: 1.2,
        duration: 0.2,
        yoyo: true,
        repeat: 1,
      });
    }
  };

  // 根据港口在左侧还是右侧调整朝向
  const rotationY = port.side === 'left' ? Math.PI / 2 : -Math.PI / 2;

  return (
    <group ref={groupRef} position={position} rotation={[0, rotationY, 0]} onClick={handleClick}>
      {/* 木质栈桥平台 */}
      <mesh castShadow position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <boxGeometry args={[3, 2.5, 0.15]} />
        <meshStandardMaterial color="#8D6E63" />
      </mesh>

      {/* 木板纹理条 */}
      {[...Array(4)].map((_, i) => (
        <mesh
          key={i}
          castShadow
          position={[-1.2 + i * 0.8, 0.12, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <boxGeometry args={[0.15, 2.5, 0.02]} />
          <meshStandardMaterial color="#6D4C41" />
        </mesh>
      ))}

      {/* 主建筑 - 木质结构 */}
      <mesh castShadow position={[0, 1.5, 0]}>
        <boxGeometry args={[2, 2.5, 1.8]} />
        <meshStandardMaterial color="#8D6E63" />
      </mesh>

      {/* 深色边框 */}
      <mesh castShadow position={[0, 1.5, 0.95]}>
        <boxGeometry args={[2.1, 2.6, 0.1]} />
        <meshStandardMaterial color="#6D4C41" />
      </mesh>

      {/* 茅草屋顶 */}
      <mesh castShadow position={[0, 3, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[1.5, 1, 4]} />
        <meshStandardMaterial color="#A1887F" />
      </mesh>

      {/* 红色大门 */}
      <mesh castShadow position={[0, 0.8, 0.96]}>
        <boxGeometry args={[0.7, 1.4, 0.15]} />
        <meshStandardMaterial color="#C62828" />
      </mesh>

      {/* 微笑脸部 - 原版标志性元素 */}
      {/* 脸部轮廓 */}
      <mesh castShadow position={[0, 0.8, 1.04]}>
        <circleGeometry args={[0.3, 32]} />
        <meshStandardMaterial color="#FFF8DC" />
      </mesh>

      {/* 眼睛 */}
      <mesh castShadow position={[-0.1, 0.88, 1.08]}>
        <circleGeometry args={[0.05, 16]} />
        <meshStandardMaterial color="#000000" />
      </mesh>
      <mesh castShadow position={[0.1, 0.88, 1.08]}>
        <circleGeometry args={[0.05, 16]} />
        <meshStandardMaterial color="#000000" />
      </mesh>

      {/* 微笑嘴巴 */}
      <mesh castShadow position={[0, 0.74, 1.08]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.08, 0.015, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#000000" />
      </mesh>

      {/* 黄色窗户 */}
      <mesh castShadow position={[0.6, 1.7, 0.96]}>
        <boxGeometry args={[0.35, 0.35, 0.15]} />
        <meshStandardMaterial color="#FFEB3B" />
      </mesh>
      <mesh castShadow position={[-0.6, 1.7, 0.96]}>
        <boxGeometry args={[0.35, 0.35, 0.15]} />
        <meshStandardMaterial color="#FFEB3B" />
      </mesh>

      {/* 港口编号标识 */}
      <mesh position={[0, 3.8, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 0.12, 32]} />
        <meshStandardMaterial color="#C62828" />
      </mesh>
      <Text
        position={[0, 3.8, 0.15]}
        fontSize={0.2}
        color="#FFFFFF"
        anchorX="center"
        anchorY="middle"
        rotation={[0, -rotationY, 0]}
      >
        {index}
      </Text>

      {/* 棕榈树装饰 */}
      <group position={[1.3, 0.2, 1]}>
        {/* 树干 */}
        <mesh castShadow>
          <cylinderGeometry args={[0.06, 0.1, 1.2, 8]} />
          <meshStandardMaterial color="#8B4513" />
        </mesh>
        {/* 树叶 */}
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh
            key={i}
            castShadow
            position={[0, 0.7, 0]}
            rotation={[
              Math.PI / 4 + Math.random() * 0.2,
              (i * Math.PI) / 2.5,
              Math.random() * 0.3
            ]}
          >
            <coneGeometry args={[0.25, 0.65, 4]} />
            <meshStandardMaterial color="#228B22" />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export default Port3D;