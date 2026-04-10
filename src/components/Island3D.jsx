import { useRef, useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import * as THREE from 'three';

const Island3D = ({ position = [0, 0, 0], scale = 1, rotation = [0, 0, 0] }) => {
  const groupRef = useRef();

  // 加载 GLB 模型
  const gltf = useLoader(GLTFLoader, '/models/island.glb');

  // 克隆并处理模型
  const islandModel = useMemo(() => {
    if (!gltf) return null;

    // 克隆场景
    const cloned = gltf.scene.clone();

    // 计算边界框
    const box = new THREE.Box3().setFromObject(cloned);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    // 调整缩放
    const targetScale = scale;
    cloned.scale.setScalar(targetScale);

    // 居中并调整位置
    cloned.position.set(
      -center.x * targetScale,
      -center.y * targetScale,
      -center.z * targetScale
    );

    // 设置材质和阴影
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
                return new THREE.MeshStandardMaterial({
                  color: mat.color || 0x8B7355,
                  map: mat.map,
                  roughness: 0.8,
                  metalness: 0.0,
                });
              }
              return mat;
            });
          } else if (child.material.isMeshBasicMaterial || child.material.isMeshLambertMaterial) {
            const oldMat = child.material;
            child.material = new THREE.MeshStandardMaterial({
              color: oldMat.color || 0x8B7355,
              map: oldMat.map,
              roughness: 0.8,
              metalness: 0.0,
            });
          }
        } else {
          // 没有材质，添加默认材质
          child.material = new THREE.MeshStandardMaterial({
            color: 0x8B7355,
            roughness: 0.8,
            metalness: 0.0,
          });
        }
      }
    });

    return cloned;
  }, [gltf, scale]);

  if (!islandModel) return null;

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      <primitive object={islandModel} />
    </group>
  );
};

export default Island3D;
