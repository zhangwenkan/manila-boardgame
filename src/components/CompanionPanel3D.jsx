import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';

// 单个3D小兵棋子组件 - 点击选中版本
export const CompanionPiece3D = ({ playerColor, position, index, isSilver = false, isSelectable, onSelect, isSelected }) => {
  const meshRef = useRef();
  
  // 放大比例 - 更大
  const scale = 2.5;

  // 加载 concrete 材质（玩家1黑色小兵使用）
  const concreteGltf = useGLTF('/material/concrete/concrete_tile_facade_4k.gltf');
  
  // 加载 pink 贴图（玩家2粉色小兵使用）
  const pinkBaseColor = useTexture('/material/pink/Metal_007_basecolor.png');
  const pinkNormal = useTexture('/material/pink/Metal_007_normal.png');
  const pinkMetallic = useTexture('/material/pink/Metal_007_metallic.png');
  const pinkRoughness = useTexture('/material/pink/Metal_007_roughness.png');
  const pinkAO = useTexture('/material/pink/Metal_007_ambientOcclusion.png');
  
  // 加载 sliver 贴图（玩家4银色小兵使用）
  const sliverBaseColor = useTexture('/material/sliver/Metal050C_1K-JPG_Color.jpg');
  const sliverNormal = useTexture('/material/sliver/Metal050C_1K-JPG_NormalGL.jpg');
  const sliverMetallic = useTexture('/material/sliver/Metal050C_1K-JPG_Metalness.jpg');
  const sliverRoughness = useTexture('/material/sliver/Metal050C_1K-JPG_Roughness.jpg');
  
  // 获取 concrete 材质
  const concreteMaterial = useMemo(() => {
    if (!concreteGltf || !concreteGltf.scene) return null;
    let material = null;
    concreteGltf.scene.traverse((child) => {
      if (child.isMesh && child.material) {
        material = child.material.clone();
        material.side = THREE.DoubleSide;
      }
    });
    return material;
  }, [concreteGltf]);
  
  // 创建 pink 材质（玩家2粉色小兵使用）
  const pinkMaterial = useMemo(() => {
    pinkBaseColor.colorSpace = THREE.SRGBColorSpace;
    pinkNormal.colorSpace = THREE.LinearSRGBColorSpace;
    pinkMetallic.colorSpace = THREE.LinearSRGBColorSpace;
    pinkRoughness.colorSpace = THREE.LinearSRGBColorSpace;
    pinkAO.colorSpace = THREE.LinearSRGBColorSpace;
    const mat = new THREE.MeshStandardMaterial({
      map: pinkBaseColor,
      normalMap: pinkNormal,
      metalnessMap: pinkMetallic,
      roughnessMap: pinkRoughness,
      aoMap: pinkAO,
    });
    return mat;
  }, [pinkBaseColor, pinkNormal, pinkMetallic, pinkRoughness, pinkAO]);
  
  // 创建 sliver 材质（玩家4银色小兵使用）
  const sliverMaterial = useMemo(() => {
    sliverBaseColor.colorSpace = THREE.SRGBColorSpace;
    sliverNormal.colorSpace = THREE.LinearSRGBColorSpace;
    sliverMetallic.colorSpace = THREE.LinearSRGBColorSpace;
    sliverRoughness.colorSpace = THREE.LinearSRGBColorSpace;
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xffffff),
      map: sliverBaseColor,
      normalMap: sliverNormal,
      metalnessMap: sliverMetallic,
      roughnessMap: sliverRoughness,
      metalness: 1.0,
      roughness: 0.2,
      envMapIntensity: 1.5,
    });
    return mat;
  }, [sliverBaseColor, sliverNormal, sliverMetallic, sliverRoughness]);
  
  // 判断是否是玩家1（黑色）、玩家2（粉色）、玩家3（青色）、玩家4（银色）
  const isPlayer1 = playerColor === '#3D3D3D';
  const isPlayer2 = playerColor === '#FF85C1';
  const isPlayer3 = playerColor === '#40E0FF';
  const isPlayer4 = playerColor === '#E8E8E8';

  // 动画：选中时旋转
  useFrame((state) => {
    if (meshRef.current) {
      // 选中时缓慢旋转
      if (isSelected) {
        const time = state.clock.getElapsedTime();
        meshRef.current.rotation.y = time * 0.8;
      } else {
        // 未选中时保持无旋转
        meshRef.current.rotation.y = 0;
      }
    }
  });

  // 材质 - 所有玩家都使用 concrete 材质，但颜色不同
  const material = useMemo(() => {
    if (!concreteMaterial) {
      // 如果 concrete 材质还没加载好，使用纯色
      return new THREE.MeshStandardMaterial({
        color: new THREE.Color(playerColor),
        roughness: 0.4,
        metalness: 0.1,
        emissive: new THREE.Color(isSelected ? playerColor : '#000000'),
        emissiveIntensity: isSelected ? 0.5 : 0,
      });
    }
    
    const mat = concreteMaterial.clone();
    
    // 玩家1黑色 - 恢复原来的黑色
    if (isPlayer1) {
      mat.color = new THREE.Color('#3D3D3D');
      mat.emissive = new THREE.Color(isSelected ? '#3D3D3D' : '#000000');
      mat.emissiveIntensity = isSelected ? 0.5 : 0;
      return mat;
    }
    
    // 玩家2粉色
    if (isPlayer2) {
      mat.color = new THREE.Color('#FF9AAE'); // 稍暗的粉色
      mat.emissive = new THREE.Color('#FF9AAE');
      mat.emissiveIntensity = 0.25; // 降低自发光
      return mat;
    }
    
    // 玩家3青色
    if (isPlayer3) {
      mat.color = new THREE.Color('rgb(64, 224, 255)'); // 稍暗的青色
      mat.emissive = new THREE.Color('rgb(64, 224, 255)');
      mat.emissiveIntensity = 0.25; // 降低自发光
      return mat;
    }
    
    // 玩家4银色 - 使用 concrete 材质，颜色为液态银
    if (isPlayer4) {
      mat.color = new THREE.Color('#C0C0C0'); // 银色
      mat.emissive = new THREE.Color('#E8E8E8'); // 轻微自发光模拟金属光泽
      mat.emissiveIntensity = 0.25;
      mat.metalness = 0.8; // 增加金属感
      mat.roughness = 0.3; // 降低粗糙度
      return mat;
    }
    
    return mat;
  }, [isPlayer1, isPlayer2, isPlayer3, isPlayer4, concreteMaterial, playerColor, isSelected]);

  // 处理点击
  const handleClick = () => {
    if (isSelectable && onSelect) {
      onSelect();
    }
  };

  return (
    <group ref={meshRef} position={position} scale={scale}>
      {/* 小兵底座 - 更宽更稳 */}
      <mesh castShadow position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.12, 0.14, 0.06, 32]} />
        <primitive object={material} attach="material" />
      </mesh>

      {/* 小兵身体 */}
      <mesh castShadow position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.08, 0.11, 0.18, 32]} />
        <primitive object={material} attach="material" />
      </mesh>

      {/* 小兵头部 */}
      <mesh position={[0, 0.3, 0]} castShadow>
        <sphereGeometry args={[0.09, 32, 32]} />
        <primitive object={material} attach="material" />
      </mesh>

      {/* 头部装饰环 */}
      <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.1, 0.008, 16, 32]} />
        <meshStandardMaterial color="#FFD700" roughness={0.3} metalness={0.5} />
      </mesh>

      {/* 点击区域 - 透明 */}
      {isSelectable && (
        <Html center position={[0, 0.35, 0]}>
          <div
            onClick={handleClick}
            style={{
              width: '60px',
              height: '70px',
              cursor: 'pointer',
              background: 'transparent',
              pointerEvents: 'auto',
            }}
          />
        </Html>
      )}
    </group>
  );
};

// 放置在货物卡片上的3D小兵 - 尺寸匹配位置分数圆圈
export const PlacedCompanion3D = ({ position, playerColor, isSilver }) => {
  const meshRef = useRef();

  // 加载 concrete 材质（玩家1黑色小兵使用）
  const concreteGltf = useGLTF('/material/concrete/concrete_tile_facade_4k.gltf');
  
  // 加载 pink 贴图（玩家2粉色小兵使用）
  const pinkBaseColor = useTexture('/material/pink/Metal_007_basecolor.png');
  const pinkNormal = useTexture('/material/pink/Metal_007_normal.png');
  const pinkMetallic = useTexture('/material/pink/Metal_007_metallic.png');
  const pinkRoughness = useTexture('/material/pink/Metal_007_roughness.png');
  const pinkAO = useTexture('/material/pink/Metal_007_ambientOcclusion.png');
  
  // 创建 pink 材质
  const pinkMaterial = useMemo(() => {
    pinkBaseColor.colorSpace = THREE.SRGBColorSpace;
    pinkNormal.colorSpace = THREE.LinearSRGBColorSpace;
    pinkMetallic.colorSpace = THREE.LinearSRGBColorSpace;
    pinkRoughness.colorSpace = THREE.LinearSRGBColorSpace;
    pinkAO.colorSpace = THREE.LinearSRGBColorSpace;
    const mat = new THREE.MeshStandardMaterial({
      map: pinkBaseColor,
      normalMap: pinkNormal,
      metalnessMap: pinkMetallic,
      roughnessMap: pinkRoughness,
      aoMap: pinkAO,
    });
    return mat;
  }, [pinkBaseColor, pinkNormal, pinkMetallic, pinkRoughness, pinkAO]);
  
  // 加载 sliver 贴图（玩家4银色小兵使用）
  const sliverBaseColor = useTexture('/material/sliver/Metal050C_1K-JPG_Color.jpg');
  const sliverNormal = useTexture('/material/sliver/Metal050C_1K-JPG_NormalGL.jpg');
  const sliverMetallic = useTexture('/material/sliver/Metal050C_1K-JPG_Metalness.jpg');
  const sliverRoughness = useTexture('/material/sliver/Metal050C_1K-JPG_Roughness.jpg');
  
  // 创建 sliver 材质
  const sliverMaterial = useMemo(() => {
    sliverBaseColor.colorSpace = THREE.SRGBColorSpace;
    sliverNormal.colorSpace = THREE.LinearSRGBColorSpace;
    sliverMetallic.colorSpace = THREE.LinearSRGBColorSpace;
    sliverRoughness.colorSpace = THREE.LinearSRGBColorSpace;
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xffffff),
      map: sliverBaseColor,
      normalMap: sliverNormal,
      metalnessMap: sliverMetallic,
      roughnessMap: sliverRoughness,
      metalness: 1.0,
      roughness: 0.2,
      envMapIntensity: 1.5,
    });
    return mat;
  }, [sliverBaseColor, sliverNormal, sliverMetallic, sliverRoughness]);
  
  // 判断是否是玩家1（黑色）、玩家2（粉色）、玩家3（青色）、玩家4（银色）
  var isPlayer1 = playerColor === '#3D3D3D';
  var isPlayer2 = playerColor === '#FF85C1';
  var isPlayer3 = playerColor === '#40E0FF';
  var isPlayer4 = playerColor === '#E8E8E8';

  // 微小动画
  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.getElapsedTime();
      meshRef.current.position.y = position[1] + Math.sin(time * 1.5) * 0.003;
    }
  });

  const color = playerColor;
  
  // 底座半径完全覆盖位置分数圆圈
  // Canvas基准: posR=18 (在baseWidth=90下)
  // 3D卡片宽度1.5对应基准宽度90
  // 所以底座半径 = 18 * (1.5/90) = 0.3
  const baseRadius = 18 * (1.5 / 90);
  const baseHeight = 0.05;
  
  // 身体和头部按比例计算，与底座协调
  const bodyTopRadius = baseRadius * 0.5;
  const bodyBottomRadius = baseRadius * 0.7;
  const bodyHeight = baseRadius * 1.0;
  const headRadius = baseRadius * 0.45;

  // 材质 - 所有玩家都使用 concrete 材质，但颜色不同
  const material = useMemo(() => {
    // 从 concrete GLTF 中提取材质
    let concreteMat = null;
    if (concreteGltf && concreteGltf.scene) {
      concreteGltf.scene.traverse((child) => {
        if (child.isMesh && child.material) {
          concreteMat = child.material.clone();
          concreteMat.side = THREE.DoubleSide;
        }
      });
    }
    
    // 如果没有 concrete 材质，使用纯色
    if (!concreteMat) {
      return new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        roughness: 0.4,
        metalness: 0.1,
      });
    }
    
    // 玩家1黑色
    if (isPlayer1) {
      concreteMat.color = new THREE.Color('#3D3D3D');
      return concreteMat;
    }
    
    // 玩家2粉色
    if (isPlayer2) {
      concreteMat.color = new THREE.Color('#FF9AAE'); // 稍暗的粉色
      concreteMat.emissive = new THREE.Color('#FF9AAE');
      concreteMat.emissiveIntensity = 0.25; // 降低自发光
      return concreteMat;
    }
    
    // 玩家3青色
    if (isPlayer3) {
      concreteMat.color = new THREE.Color('#5FD4B0'); // 稍暗的青色
      concreteMat.emissive = new THREE.Color('#5FD4B0');
      concreteMat.emissiveIntensity = 0.25; // 降低自发光
      return concreteMat;
    }
    
    // 玩家4银色 - 使用 concrete 材质，颜色为液态银
    if (isPlayer4) {
      concreteMat.color = new THREE.Color('#C0C0C0'); // 银色
      concreteMat.emissive = new THREE.Color('#E8E8E8'); // 轻微自发光
      concreteMat.emissiveIntensity = 0.3;
      concreteMat.metalness = 0.8; // 增加金属感
      concreteMat.roughness = 0.3; // 降低粗糙度
      return concreteMat;
    }
    
    return concreteMat;
  }, [isPlayer1, isPlayer2, isPlayer3, isPlayer4, concreteGltf, color]);

  return (
    <group ref={meshRef} position={position}>
      {/* 底座 - 底部在Y=0，向上延伸 */}
      <mesh castShadow position={[0, baseHeight / 2, 0]}>
        <cylinderGeometry args={[baseRadius, baseRadius, baseHeight, 32]} />
        <primitive object={material} attach="material" />
      </mesh>

      {/* 身体 - 略微收窄，放在底座上 */}
      <mesh castShadow position={[0, baseHeight + bodyHeight / 2, 0]}>
        <cylinderGeometry args={[bodyTopRadius, bodyBottomRadius, bodyHeight, 32]} />
        <primitive object={material} attach="material" />
      </mesh>

      {/* 头部 - 球形 */}
      <mesh position={[0, baseHeight + bodyHeight + headRadius * 0.8, 0]} castShadow>
        <sphereGeometry args={[headRadius, 32, 32]} />
        <primitive object={material} attach="material" />
      </mesh>

      {/* 头部装饰金环 */}
      <mesh position={[0, baseHeight + bodyHeight + headRadius * 0.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[headRadius * 1.1, 0.006, 16, 32]} />
        <meshStandardMaterial color="#FFD700" roughness={0.3} metalness={0.5} />
      </mesh>
    </group>
  );
};

// 3D小兵面板组件 - 点击选中版本
const CompanionPanel3D = ({ currentPlacingPlayer, selectingCompanion, hasPlacedCompanion, onSelectCompanion }) => {
  if (!currentPlacingPlayer) return null;
  
  const isSilver = currentPlacingPlayer.id === 4;
  const companionCount = currentPlacingPlayer.companions;

  return (
    <div style={{ 
      width: `${Math.max(120, companionCount * 80)}px`,
      height: '120px',
    }}>
      <Canvas
        camera={{ position: [0, 1.5, 2.2], fov: 50 }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={1.2} />
        <directionalLight position={[2, 4, 3]} intensity={1.0} />
        <directionalLight position={[-2, 4, -3]} intensity={0.5} color="#FFFFFF" />

        {/* 小兵棋子 - 横向排列居中，只有第一个可选中 */}
        {[...Array(companionCount)].map((_, companionIndex) => {
          // 计算居中位置，增大间距
          const totalWidth = (companionCount - 1) * 0.8;
          const xPos = -totalWidth / 2 + companionIndex * 0.8;
          // 只有第一个小兵可以选中，且只有在未放置时才能选中
          const isSelectable = companionIndex === 0 && !hasPlacedCompanion;
          // 只有在selectingCompanion时才显示选中效果
          const isSelected = isSelectable && selectingCompanion;
          
          return (
            <CompanionPiece3D
              key={`${currentPlacingPlayer.id}-${companionIndex}`}
              playerColor={currentPlacingPlayer.color}
              position={[xPos, 0, 0]}
              index={companionIndex}
              isSilver={isSilver}
              isSelectable={isSelectable}
              isSelected={isSelected}
              onSelect={onSelectCompanion}
            />
          );
        })}
      </Canvas>
    </div>
  );
};

export default CompanionPanel3D;
