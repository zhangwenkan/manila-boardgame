import { useRef, useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader';
import * as THREE from 'three';

const Workshop3D = ({ position = [0, 0, 0], scale = 1, rotation = [0, 0, 0] }) => {
  const groupRef = useRef();

  // 加载 FBX 模型
  const fbx = useLoader(FBXLoader, '/models/repair_workshop.fbx');

  // 克隆并处理模型
  const workshopModel = useMemo(() => {
    if (!fbx) return null;

    // 克隆模型
    const cloned = fbx.clone();

    // 计算边界框
    const box = new THREE.Box3().setFromObject(cloned);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    // 调整缩放 - 直接使用传入的 scale
    const targetScale = scale;
    cloned.scale.setScalar(targetScale);

    // 居中并调整位置
    cloned.position.set(
      -center.x * targetScale,
      -center.y * targetScale,
      -center.z * targetScale
    );

    // 设置材质和阴影 - 确保材质正确显示
    cloned.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;

        // 处理材质
        if (child.material) {
          // 如果是数组材质
          if (Array.isArray(child.material)) {
            child.material = child.material.map(mat => {
              if (mat.isMeshBasicMaterial || mat.isMeshLambertMaterial) {
                // 转换为 StandardMaterial 以更好地支持光照
                return new THREE.MeshStandardMaterial({
                  color: mat.color || 0x8B4513,
                  map: mat.map,
                  roughness: 0.8,
                  metalness: 0.0,
                });
              }
              return mat;
            });
          } else if (child.material.isMeshBasicMaterial || child.material.isMeshLambertMaterial) {
            // 单材质，转换为 StandardMaterial
            const oldMat = child.material;
            child.material = new THREE.MeshStandardMaterial({
              color: oldMat.color || 0x8B4513,
              map: oldMat.map,
              roughness: 0.8,
              metalness: 0.0,
            });
          }
          // 如果是 StandardMaterial，保持原样
        } else {
          // 没有材质，添加默认材质
          child.material = new THREE.MeshStandardMaterial({
            color: 0x8B4513,
            roughness: 0.8,
            metalness: 0.0,
          });
        }
      }
    });

    return cloned;
  }, [fbx, scale]);

  if (!workshopModel) return null;

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      <primitive object={workshopModel} />
    </group>
  );
};

export default Workshop3D;
