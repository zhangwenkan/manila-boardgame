import { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Html, useFBX, useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { PlacedCompanion3D } from './CompanionPanel3D';

// 圆角平面组件
const RoundedPlane = ({ width, height, radius, position, color, opacity = 1, transparent = false }) => {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    const x = -width / 2;
    const y = -height / 2;
    
    // 绘制圆角矩形
    shape.moveTo(x + radius, y);
    shape.lineTo(x + width - radius, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + radius);
    shape.lineTo(x + width, y + height - radius);
    shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    shape.lineTo(x + radius, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y, x + radius, y);
    
    return new THREE.ShapeGeometry(shape);
  }, [width, height, radius]);
  
  return (
    <mesh position={position} geometry={geometry}>
      <meshStandardMaterial 
        color={color} 
        side={THREE.DoubleSide}
        transparent={transparent}
        opacity={opacity}
      />
    </mesh>
  );
};

// 梯形平面组件（船头窄，船尾宽）
const TrapezoidPlane = ({ topWidth, bottomWidth, height, radius, topRadius, bottomRadius, position, color, material, opacity = 1, transparent = false }) => {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    const halfTop = topWidth / 2;
    const halfBottom = bottomWidth / 2;
    const halfHeight = height / 2;
    
    // 使用不同的圆角半径：topRadius 船尾，bottomRadius 船头
    const tr = topRadius !== undefined ? topRadius : radius;
    const br = bottomRadius !== undefined ? bottomRadius : radius;
    
    // 绘制圆角梯形
    // 从左上角开始（船尾，较宽）
    shape.moveTo(-halfBottom + tr, halfHeight);
    shape.lineTo(halfBottom - tr, halfHeight);
    shape.quadraticCurveTo(halfBottom, halfHeight, halfBottom, halfHeight - tr);
    // 右边（船头方向，变窄）
    shape.lineTo(halfTop, -halfHeight + br);
    shape.quadraticCurveTo(halfTop, -halfHeight, halfTop - br, -halfHeight);
    // 底部（船头，较窄）
    shape.lineTo(-halfTop + br, -halfHeight);
    shape.quadraticCurveTo(-halfTop, -halfHeight, -halfTop, -halfHeight + br);
    // 左边（船尾方向，变宽）
    shape.lineTo(-halfBottom, halfHeight - tr);
    shape.quadraticCurveTo(-halfBottom, halfHeight, -halfBottom + tr, halfHeight);
    
    return new THREE.ShapeGeometry(shape);
  }, [topWidth, bottomWidth, height, radius, topRadius, bottomRadius]);
  
  // 如果提供了材质，使用材质；否则使用颜色
  if (material) {
    return (
      <mesh position={position} geometry={geometry}>
        <primitive object={material} attach="material" />
      </mesh>
    );
  }
  
  return (
    <mesh position={position} geometry={geometry}>
      <meshStandardMaterial 
        color={color} 
        side={THREE.DoubleSide}
        transparent={transparent}
        opacity={opacity}
      />
    </mesh>
  );
};

// 3D曲面布料旗帜组件 - 带有风吹动画效果，支持不同材质
const ValueFlag = ({ totalValue, color, cargo }) => {
  const flagRef = useRef();
  const clothRef = useRef();
  
  // 加载 terry_cloth 材质（丝绸旗帜使用蓝色，翡翠使用绿色，肉蔻/坚果使用棕色，人参使用黄色）
  const blueTerryClothGltf = useGLTF('/material/terry_cloth/blue/terry_cloth_1k.gltf');
  const greenTerryClothGltf = useGLTF('/material/terry_cloth/green/stretch_poplin_1k.gltf');
  const brownTerryClothGltf = useGLTF('/material/terry_cloth/brown/fabric_leather_02_1k.gltf');
  const yellowTerryClothGltf = useGLTF('/material/terry_cloth/yellow/hessian_380_1k.gltf');
  
  // 判断是否是丝绸、翡翠、肉蔻/坚果或人参
  const isSilk = cargo === 'silk';
  const isJade = cargo === 'jade';
  const isNutmeg = cargo === 'nutmeg';
  const isGinseng = cargo === 'ginseng';
  const useTerryCloth = isSilk || isJade || isNutmeg || isGinseng;
  
  // 创建带有数字的旗帜贴图（带背景色）
  const flagTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 448;
    const ctx = canvas.getContext('2d');
    
    // 背景色基于货物颜色
    const flagColor = color || '#8B4513';
    ctx.fillStyle = flagColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制数字
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 200px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 4;
    ctx.fillText(totalValue.toString(), canvas.width / 2, canvas.height / 2);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [totalValue, color]);
  
  // 加载 brown 材质的 diffuse 纹理
  const brownDiffuseTexture = useTexture('/material/terry_cloth/brown/textures/fabric_leather_02_diff_1k.jpg');
  
  // 加载 yellow 材质的 diffuse 纹理
  const yellowDiffuseTexture = useTexture('/material/terry_cloth/yellow/textures/hessian_380_diff_1k.jpg');
  
  // 创建肉蔻/坚果的完整旗帜贴图（brown 皮革背景 + 数字）
  const nutmegFlagTexture = useMemo(() => {
    if (!isNutmeg || !brownDiffuseTexture) return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 448;
    const ctx = canvas.getContext('2d');
    
    // 绘制 brown 皮革纹理作为背景
    ctx.drawImage(brownDiffuseTexture.image, 0, 0, canvas.width, canvas.height);
    
    // 绘制数字
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 200px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 4;
    ctx.fillText(totalValue.toString(), canvas.width / 2, canvas.height / 2);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [isNutmeg, brownDiffuseTexture, totalValue]);
  
  // 创建人参的完整旗帜贴图（yellow 缎面背景 + 数字）
  const ginsengFlagTexture = useMemo(() => {
    if (!isGinseng || !yellowDiffuseTexture) return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 448;
    const ctx = canvas.getContext('2d');
    
    // 绘制 yellow 缎面纹理作为背景
    ctx.drawImage(yellowDiffuseTexture.image, 0, 0, canvas.width, canvas.height);
    
    // 绘制数字
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 200px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 4;
    ctx.fillText(totalValue.toString(), canvas.width / 2, canvas.height / 2);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [isGinseng, yellowDiffuseTexture, totalValue]);
  
  // 创建人参的货物卡片贴图（yellow 缎面纹理）
  const ginsengCardTexture = useMemo(() => {
    if (!isGinseng || !yellowDiffuseTexture) return null;
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 1800;
    const ctx = canvas.getContext('2d');
    
    // 绘制 yellow 缎面纹理作为背景
    ctx.drawImage(yellowDiffuseTexture.image, 0, 0, canvas.width, canvas.height);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [isGinseng, yellowDiffuseTexture]);
  
  // 获取 terry_cloth 材质
  const terryClothMaterial = useMemo(() => {
    let gltf;
    if (isGinseng) {
      gltf = yellowTerryClothGltf;
    } else if (isNutmeg) {
      gltf = brownTerryClothGltf;
    } else if (isJade) {
      gltf = greenTerryClothGltf;
    } else {
      gltf = blueTerryClothGltf;
    }
    if (!gltf || !gltf.scene) return null;
    let material = null;
    gltf.scene.traverse((child) => {
      if (child.isMesh && child.material) {
        material = child.material.clone();
        material.side = THREE.DoubleSide;
        // 人参和肉蔻保留材质原本的设置
        // 其他材质设置布料质感参数
        if (!isGinseng && !isNutmeg) {
          material.roughness = 0.9; // 高粗糙度，布料感
          material.metalness = 0.0; // 无金属感
          // 如果材质有 sheen 属性，设置丝绒光泽
          if (material.sheen !== undefined) {
            material.sheen = 1.0;
            material.sheenRoughness = 0.5;
            material.sheenColor = new THREE.Color(0xffffff);
          }
        }
      }
    });
    return material;
  }, [isGinseng, isNutmeg, isJade, blueTerryClothGltf, greenTerryClothGltf, brownTerryClothGltf, yellowTerryClothGltf]);
  
  // 创建曲面旗帜几何体
  const flagGeometry = useMemo(() => {
    // 使用平面几何体，增加分段数以获得平滑的曲面
    const width = 0.4;
    const height = 0.35;
    const segmentsX = 20;
    const segmentsY = 15;
    const geometry = new THREE.PlaneGeometry(width, height, segmentsX, segmentsY);
    
    // 初始状态：让旗帜略微弯曲（挂在旗杆上的自然下垂）
    const positionAttribute = geometry.attributes.position;
    for (let i = 0; i < positionAttribute.count; i++) {
      const x = positionAttribute.getX(i);
      const y = positionAttribute.getY(i);
      
      // 左侧（连接旗杆处）保持平直，右侧自然下垂弯曲
      const bendFactor = (x + width / 2) / width; // 0 到 1
      const z = Math.sin(bendFactor * Math.PI * 0.3) * 0.05 * bendFactor;
      
      positionAttribute.setZ(i, z);
    }
    
    geometry.computeVertexNormals();
    return geometry;
  }, []);
  
  // 动画：布料飘动效果
  useFrame((state) => {
    if (clothRef.current && flagGeometry) {
      const time = state.clock.getElapsedTime();
      const positionAttribute = flagGeometry.attributes.position;
      const originalPositions = flagGeometry.userData.originalPositions;
      
      // 保存原始位置（第一次运行时）
      if (!originalPositions) {
        flagGeometry.userData.originalPositions = positionAttribute.array.slice();
        return;
      }
      
      const width = 0.4;
      
      for (let i = 0; i < positionAttribute.count; i++) {
        const origX = originalPositions[i * 3];
        const origY = originalPositions[i * 3 + 1];
        const origZ = originalPositions[i * 3 + 2];
        
        // 计算距离旗杆的距离（左侧是旗杆连接处）
        const distanceFromPole = (origX + width / 2) / width; // 0 到 1
        
        // 风吹效果：越远离旗杆，波动越大
        // 使用多个正弦波叠加，模拟自然的风吹效果
        const windStrength = distanceFromPole * 0.08;
        const wave1 = Math.sin(time * 2 + origY * 6 + distanceFromPole * 4) * windStrength;
        const wave2 = Math.sin(time * 3 + origY * 10 + distanceFromPole * 6) * windStrength * 0.5;
        const wave3 = Math.cos(time * 1.5 + origX * 4) * windStrength * 0.3;
        
        // Z轴方向的波动（前后飘动）
        const z = origZ + wave1 + wave2 + wave3;
        
        positionAttribute.setZ(i, z);
      }
      
      positionAttribute.needsUpdate = true;
      flagGeometry.computeVertexNormals();
    }
  });
  
  // 旗帜材质
  const flagMaterial = useMemo(() => {
    // 丝绸、翡翠和肉蔻使用 terry_cloth 材质
    if (useTerryCloth && terryClothMaterial) {
      const mat = terryClothMaterial.clone();
      // 肉蔻/坚果使用完整的旗帜贴图（brown 背景 + 数字）
      // 丝绸和翡翠使用带背景的数字贴图覆盖
      if (isNutmeg) {
        mat.map = nutmegFlagTexture;
      } else if (isGinseng) {
        // 人参使用 ginsengFlagTexture（yellow 缎面背景 + 数字）
        mat.map = ginsengFlagTexture;
      } else {
        mat.map = flagTexture;
        // flagTexture 已经包含背景色，不需要再设置 color
      }
      // 人参（crepe_satin）保留材质原本的 roughness 和 metalness
      // 其他材质设置布料质感参数
      if (!isGinseng) {
        mat.roughness = 0.9;
        mat.metalness = 0.0;
        // 只有非人参才覆盖 sheen 颜色
        if (mat.sheen !== undefined) {
          mat.sheen = 1.0;
          mat.sheenRoughness = 0.5;
          mat.sheenColor = new THREE.Color(0xffffff);
        }
      }
      return mat;
    }
    // 其他使用纯色材质
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      side: THREE.DoubleSide,
      roughness: 0.9,
      metalness: 0.1,
    });
  }, [useTerryCloth, isNutmeg, isGinseng, terryClothMaterial, flagTexture, nutmegFlagTexture, ginsengFlagTexture, color]);
  
  return (
    <group ref={flagRef} position={[0, 0.25, 1.3]}>
      {/* 旗杆 - 插在船头，放在右侧（镜像后显示在左侧） */}
      <mesh position={[0.2, 0.4, 0]}>
        <cylinderGeometry args={[0.025, 0.03, 0.8, 8]} />
        <meshStandardMaterial color="#5D4037" roughness={0.7} />
      </mesh>
      
      {/* 旗杆顶部金色球 */}
      <mesh position={[0.2, 0.8, 0]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color="#FFD700" roughness={0.2} metalness={0.8} />
      </mesh>
      
      {/* 旗帜布料 - 3D曲面，放在左侧连接旗杆（镜像后显示在右侧） */}
      <mesh 
        ref={clothRef}
        position={[0, 0.55, 0]} 
        geometry={flagGeometry}
        rotation={[0, 0, 0]}
        scale={[-1, 1, 1]}
      >
        <primitive object={flagMaterial} attach="material" />
      </mesh>
      
      {/* 旗帜数字贴图 - 叠加在材质上 */}
      {/* 非 terry_cloth 材质使用完整贴图 */}
      {!useTerryCloth && (
        <mesh 
          position={[0, 0.55, 0.01]} 
          geometry={flagGeometry}
          rotation={[0, 0, 0]}
          scale={[-1, 1, 1]}
        >
          <meshStandardMaterial 
            map={flagTexture}
            transparent={true}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
      

    </group>
  );
};

// 颜色调整函数
const adjustColor = (color, amount) => {
  const hex = color.replace('#', '');
  const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) + amount));
  const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) + amount));
  const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) + amount));
  return `rgb(${r},${g},${b})`;
};

// 绘制翡翠图标
const drawJadeIcon = (ctx, x, y, size) => {
  ctx.beginPath();
  ctx.ellipse(x, y, size, size * 0.9, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#1a5c3a';
  ctx.fill();
  
  ctx.beginPath();
  ctx.ellipse(x, y, size * 0.85, size * 0.75, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#2E8B57';
  ctx.fill();
  
  ctx.beginPath();
  ctx.ellipse(x - 1, y, size * 0.6, size * 0.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#3CB371';
  ctx.fill();
  
  ctx.beginPath();
  ctx.ellipse(x - size * 0.3, y - size * 0.3, size * 0.3, size * 0.2, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(80,200,120,0.8)';
  ctx.fill();
  
  ctx.beginPath();
  ctx.ellipse(x - size * 0.35, y - size * 0.35, size * 0.15, size * 0.1, -0.3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fill();
};

// Canvas 绘制货物卡片的装饰层（用于丝绸材质卡片）
const drawCargoCardOverlay = (ctx, cargo, width, height, canPlaceCompanion = false, placedPositions = []) => {
  const { positions, icon } = cargo;
  
  ctx.clearRect(0, 0, width, height);
  
  // 计算缩放比例（基于基准尺寸90x200）
  const scale = width / 90;
  
  // 应用缩放
  ctx.save();
  ctx.scale(scale, scale);
  
  // 使用基准尺寸绘制
  const baseWidth = 90;
  const baseHeight = 200;
  
  // 背景装饰图标 - 分散在卡片中
  const iconPositions = [
    [baseWidth * 0.2, baseHeight * 0.15],
    [baseWidth * 0.8, baseHeight * 0.2],
    [baseWidth * 0.15, baseHeight * 0.5],
    [baseWidth * 0.85, baseHeight * 0.55],
    [baseWidth * 0.25, baseHeight * 0.85],
    [baseWidth * 0.75, baseHeight * 0.8],
  ];
  iconPositions.forEach(([ix, iz], idx) => {
    if (icon === 'jade') {
      drawJadeIcon(ctx, ix, iz, 12);
    } else {
      ctx.font = '20px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(icon, ix, iz);
    }
  });
  
  // 位置分数圆圈 - 动态布局，居中分布在卡片上
  const posCount = positions.length;
  
  // 翡翠特殊处理：圆圈略小
  const isJade = icon === 'jade';
  const posR = isJade ? 14 : 18;
  
  const topPadding = 15;
  const bottomPadding = 8;
  
  // 圆圈间距
  const posGap = isJade ? 3 : 5;
  
  // 计算所有圆圈的总高度
  const totalCircleHeight = posCount * posR * 2 + (posCount - 1) * posGap;
  
  // 可用空间
  const availableHeight = baseHeight - topPadding - bottomPadding;
  
  // 第一个圆圈中心位置
  const posStartY = topPadding + (availableHeight - totalCircleHeight) / 2 + posR;
  
  positions.forEach((pos, i) => {
    const posX = baseWidth / 2;
    const posY = posStartY + i * (posR * 2 + posGap);
    
    // 圆圈阴影
    ctx.beginPath();
    ctx.arc(posX + 1, posY + 1, posR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fill();
    
    // 圆圈渐变
    const posGradient = ctx.createRadialGradient(posX - 3, posY - 3, 0, posX, posY, posR);
    posGradient.addColorStop(0, '#ffffff');
    posGradient.addColorStop(0.5, '#f0f0f0');
    posGradient.addColorStop(1, '#d5d5d5');
    ctx.beginPath();
    ctx.arc(posX, posY, posR, 0, Math.PI * 2);
    ctx.fillStyle = posGradient;
    ctx.fill();
    ctx.strokeStyle = '#4e342e';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    
    // 位置数字
    ctx.fillStyle = '#1a1a1a';
    ctx.font = `bold ${isJade ? 12 : 14}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pos.toString(), posX, posY);
  });
  
  // 如果可以选择放置位置，绘制绿色指示圆圈
  if (canPlaceCompanion) {
    positions.forEach((pos, i) => {
      // 如果这个位置已经有小兵，跳过
      if (placedPositions && placedPositions.includes(i)) return;
      
      const posX = baseWidth / 2;
      const posY = posStartY + i * (posR * 2 + posGap);
      
      // 绿色圆圈覆盖
      ctx.beginPath();
      ctx.arc(posX, posY, posR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 255, 0, 0.6)';
      ctx.fill();
      ctx.strokeStyle = '#00FF00';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }
  
  ctx.restore();
};

// Canvas 绘制货物卡片
const drawCargoCard = (ctx, cargo, width, height, canPlaceCompanion = false, placedPositions = []) => {
  const { id, name, totalValue, positions, color, icon } = cargo;
  
  ctx.clearRect(0, 0, width, height);
  
  // 计算缩放比例（基于基准尺寸90x200）
  const scale = width / 90;
  
  // 应用缩放
  ctx.save();
  ctx.scale(scale, scale);
  
  // 使用基准尺寸绘制
  const baseWidth = 90;
  const baseHeight = 200;
  
  // 不翻转Canvas，用mesh旋转处理镜像
  
  // 圆角矩形函数
  const roundRect = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };
  
  const padding = 4;
  const cardW = baseWidth - padding * 2;
  const cardH = baseHeight - padding * 2;
  
  // 外边框
  ctx.fillStyle = '#5d4037';
  roundRect(padding, padding, cardW, cardH, 6);
  ctx.fill();
  
  // 卡片主体渐变背景
  const gradient = ctx.createLinearGradient(padding, padding, padding, cardH);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, adjustColor(color, -30));
  ctx.fillStyle = gradient;
  roundRect(padding + 2, padding + 2, cardW - 4, cardH - 4, 5);
  ctx.fill();
  
  // 木纹纹理
  ctx.strokeStyle = 'rgba(0,0,0,0.03)';
  ctx.lineWidth = 1;
  for (let i = 0; i < cardW; i += 3) {
    ctx.beginPath();
    ctx.moveTo(padding + 2 + i, padding + 2);
    ctx.lineTo(padding + 2 + i, padding + cardH - 2);
    ctx.stroke();
  }
  
  // 内边框高光
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 1;
  roundRect(padding + 4, padding + 4, cardW - 8, cardH - 8, 4);
  ctx.stroke();
  
  // 背景装饰图标 - 分散在卡片中
  const iconPositions = [
    [baseWidth * 0.2, baseHeight * 0.15],
    [baseWidth * 0.8, baseHeight * 0.2],
    [baseWidth * 0.15, baseHeight * 0.5],
    [baseWidth * 0.85, baseHeight * 0.55],
    [baseWidth * 0.25, baseHeight * 0.85],
    [baseWidth * 0.75, baseHeight * 0.8],
  ];
  iconPositions.forEach(([ix, iz], idx) => {
    if (icon === 'jade') {
      drawJadeIcon(ctx, ix, iz, 12);
    } else {
      ctx.font = '20px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(icon, ix, iz);
    }
  });
  
  // 位置分数圆圈 - 动态布局，居中分布在卡片上
  const posCount = positions.length;
  
  // 翡翠特殊处理：圆圈略小
  const isJade = icon === 'jade';
  const posR = isJade ? 14 : 18; // 翡翠圆圈略小
  
  const topPadding = 15;
  const bottomPadding = 8;
  
  // 圆圈间距 - 更紧凑
  const posGap = isJade ? 3 : 5; // 翡翠间距更小
  
  // 计算所有圆圈的总高度
  const totalCircleHeight = posCount * posR * 2 + (posCount - 1) * posGap;
  
  // 可用空间 - 从顶部到卡片底部
  const availableHeight = baseHeight - topPadding - bottomPadding;
  
  // 第一个圆圈中心位置 - 居中分布
  const posStartY = topPadding + (availableHeight - totalCircleHeight) / 2 + posR;
  
  positions.forEach((pos, i) => {
    const posX = baseWidth / 2;
    const posY = posStartY + i * (posR * 2 + posGap);
    
    // 圆圈阴影
    ctx.beginPath();
    ctx.arc(posX + 1, posY + 1, posR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fill();
    
    // 圆圈渐变
    const posGradient = ctx.createRadialGradient(posX - 3, posY - 3, 0, posX, posY, posR);
    posGradient.addColorStop(0, '#ffffff');
    posGradient.addColorStop(0.5, '#f0f0f0');
    posGradient.addColorStop(1, '#d5d5d5');
    ctx.beginPath();
    ctx.arc(posX, posY, posR, 0, Math.PI * 2);
    ctx.fillStyle = posGradient;
    ctx.fill();
    ctx.strokeStyle = '#4e342e';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    
    // 位置数字
    ctx.fillStyle = '#1a1a1a';
    ctx.font = `bold ${isJade ? 12 : 14}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pos.toString(), posX, posY);
  });
  
  // 如果可以选择放置位置，绘制绿色指示圆圈
  if (canPlaceCompanion) {
    positions.forEach((pos, i) => {
      // 如果这个位置已经有小兵，跳过
      if (placedPositions && placedPositions.includes(i)) return;
      
      const posX = baseWidth / 2;
      const posY = posStartY + i * (posR * 2 + posGap);
      
      // 绿色圆圈覆盖 - 与位置分数圆圈相同大小
      ctx.beginPath();
      ctx.arc(posX, posY, posR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 255, 0, 0.6)';
      ctx.fill();
      ctx.strokeStyle = '#00FF00';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }
  
  ctx.restore();
};

// 货物卡片纹理组件
const CargoCardTexture = ({ cargo, canPlaceCompanion, placedPositions = [], onPositionClick, shipId }) => {
  const meshRef = useRef();
  
  // 加载 terry_cloth 材质（丝绸使用蓝色，翡翠使用绿色，肉蔻/坚果使用棕色，人参使用黄色）
  const blueTerryClothGltf = useGLTF('/material/terry_cloth/blue/terry_cloth_1k.gltf');
  const greenTerryClothGltf = useGLTF('/material/terry_cloth/green/stretch_poplin_1k.gltf');
  const brownTerryClothGltf = useGLTF('/material/terry_cloth/brown/fabric_leather_02_1k.gltf');
  const yellowTerryClothGltf = useGLTF('/material/terry_cloth/yellow/hessian_380_1k.gltf');
  
  // 判断是否是丝绸、翡翠、肉蔻/坚果或人参
  const isSilk = cargo.id === 'silk';
  const isJade = cargo.id === 'jade';
  const isNutmeg = cargo.id === 'nutmeg';
  const isGinseng = cargo.id === 'ginseng';
  const useTerryCloth = isSilk || isJade || isNutmeg || isGinseng;
  
  // 加载 yellow 材质的 diffuse 纹理（用于人参货物卡片）
  const yellowDiffuseTexture = useTexture('/material/terry_cloth/yellow/textures/hessian_380_diff_1k.jpg');
  
  // 创建人参的货物卡片贴图（yellow 缎面纹理）
  const ginsengCardTexture = useMemo(() => {
    if (!isGinseng || !yellowDiffuseTexture) return null;
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 1800;
    const ctx = canvas.getContext('2d');
    
    // 绘制 yellow 缎面纹理作为背景
    ctx.drawImage(yellowDiffuseTexture.image, 0, 0, canvas.width, canvas.height);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [isGinseng, yellowDiffuseTexture]);
  
  // 获取 terry_cloth 材质
  const terryClothMaterial = useMemo(() => {
    let gltf;
    if (isGinseng) {
      gltf = yellowTerryClothGltf;
    } else if (isNutmeg) {
      gltf = brownTerryClothGltf;
    } else if (isJade) {
      gltf = greenTerryClothGltf;
    } else {
      gltf = blueTerryClothGltf;
    }
    if (!gltf || !gltf.scene) return null;
    let material = null;
    gltf.scene.traverse((child) => {
      if (child.isMesh && child.material) {
        material = child.material.clone();
        material.side = THREE.DoubleSide;
        // 人参和肉蔻保留材质原本的设置
        // 其他材质设置布料质感参数
        if (!isGinseng && !isNutmeg) {
          material.roughness = 0.9; // 高粗糙度，布料感
          material.metalness = 0.0; // 无金属感
          // 如果材质有 sheen 属性，设置丝绒光泽
          if (material.sheen !== undefined) {
            material.sheen = 1.0;
            material.sheenRoughness = 0.5;
            material.sheenColor = new THREE.Color(0xffffff);
          }
        }
      }
    });
    return material;
  }, [isGinseng, isNutmeg, isJade, blueTerryClothGltf, greenTerryClothGltf, brownTerryClothGltf, yellowTerryClothGltf]);
  
  // 创建货物卡片纹理（用于非丝绸货物）
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 1800;
    const ctx = canvas.getContext('2d');
    drawCargoCard(ctx, cargo, 800, 1800, canPlaceCompanion, placedPositions);
    
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }, [cargo, canPlaceCompanion, placedPositions]);

  // 创建丝绸/翡翠/肉蔻/人参货物卡片的装饰贴图（位置圆圈等）
  const silkOverlayTexture = useMemo(() => {
    if (!useTerryCloth) return null;
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 1800;
    const ctx = canvas.getContext('2d');
    
    // 只绘制装饰元素（位置圆圈等），不绘制背景
    drawCargoCardOverlay(ctx, cargo, 800, 1800, canPlaceCompanion, placedPositions);
    
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }, [useTerryCloth, cargo, canPlaceCompanion, placedPositions]);

  // 计算点击位置对应的是哪个分数位置
  const handleClick = (e) => {
    console.log('CargoCard clicked, canPlaceCompanion:', canPlaceCompanion);
    if (!canPlaceCompanion || !onPositionClick) return;
    
    e.stopPropagation();
    
    // 获取UV坐标
    const uv = e.uv;
    console.log('UV:', uv);
    if (!uv) return;
    
    // UV坐标：y=0是底部，y=1是顶部
    // Canvas: y=0是顶部，y=1800是底部
    // 转换UV y到Canvas y
    const canvasY = (1 - uv.y) * 1800;
    
    // 位置分数Y坐标计算 - 与drawCargoCard中的布局一致
    const baseHeight = 200;
    const topPadding = 15;
    const bottomPadding = 8;
    
    // 翡翠特殊处理
    const isJade = cargo.icon === 'jade';
    const posR = isJade ? 14 : 18;
    const posGap = isJade ? 3 : 5;
    const posCount = cargo.positions.length;
    const totalCircleHeight = posCount * posR * 2 + (posCount - 1) * posGap;
    const availableHeight = baseHeight - topPadding - bottomPadding;
    const posStartY = topPadding + (availableHeight - totalCircleHeight) / 2 + posR;
    
    // 计算位置的Canvas Y坐标
    const positionCanvasYs = cargo.positions.map((_, idx) => {
      const baseY = posStartY + idx * (posR * 2 + posGap);
      return baseY * (800 / 90);
    });
    
    // 找出最近的位置
    let closestIdx = -1;
    let minDist = Infinity;
    const clickTolerance = posR * (800 / 90) * 1.5; // 1.5倍圆圈半径作为容差
    positionCanvasYs.forEach((posY, idx) => {
      // 检查这个位置是否已经有小兵
      if (placedPositions.includes(idx)) return;
      
      const dist = Math.abs(canvasY - posY);
      if (dist < minDist && dist < clickTolerance) {
        minDist = dist;
        closestIdx = idx;
      }
    });
    
    if (closestIdx >= 0) {
      console.log('Clicked position:', closestIdx, 'on ship:', shipId);
      onPositionClick(shipId, closestIdx);
    }
  };

  // 丝绸/翡翠/肉蔻/人参货物卡片材质
  const silkCardMaterial = useMemo(() => {
    if (!useTerryCloth || !terryClothMaterial) return null;
    const mat = terryClothMaterial.clone();
    // 肉蔻/坚果/人参使用材质原本的颜色和纹理，不覆盖
    // 其他材质设置货物颜色
    if (!isNutmeg && !isGinseng) {
      mat.color = new THREE.Color(cargo.color);
    }
    // 人参和肉蔻保留材质原本的 roughness 和 metalness
    // 其他材质设置布料质感参数
    if (!isGinseng && !isNutmeg) {
      mat.roughness = 0.9;
      mat.metalness = 0.0;
      // 只有非人参/肉蔻才覆盖 sheen 颜色
      if (mat.sheen !== undefined) {
        mat.sheen = 1.0;
        mat.sheenRoughness = 0.5;
        mat.sheenColor = new THREE.Color(0xffffff);
      }
    }
    return mat;
  }, [useTerryCloth, isNutmeg, isGinseng, terryClothMaterial, cargo.color]);

  // 丝绸卡片缩放比例 - 梯形，船头窄船尾宽，完全贴合木头船
  const cardScale = 0.95;
  const cardHeight = 3.55 * cardScale; // 3.23
  const topWidth = 1.46 * cardScale; // 船尾较宽 1.425
  const bottomWidth = 1.44 * cardScale; // 船头较窄 0.8075
  
  // 所有货物卡片使用相同的梯形样式
  const topRadius = 0.4;  // 船尾圆角
  const bottomRadius = 0.1; // 船头圆角
  
  return (
    <group position={[0, -0.15, -0.4]} rotation={[-Math.PI / 2, 0, Math.PI]}>
      {/* 丝绸/翡翠/肉蔻/人参货物卡片 - 使用 terry_cloth 材质，梯形 */}
      {useTerryCloth && silkCardMaterial && (
        <>
          {/* 卡片主体 - terry_cloth 材质，梯形，完全贴合木头船，船头圆角更大 */}
          <TrapezoidPlane 
            topWidth={topWidth} 
            bottomWidth={bottomWidth}
            height={cardHeight} 
            topRadius={topRadius} 
            bottomRadius={bottomRadius}
            position={[0, 0, 0]}
            material={silkCardMaterial}
          />
          
          {/* 点击区域 - 透明梯形 */}
          <mesh
            ref={meshRef}
            position={[0, 0, 0.01]}
            onClick={handleClick}
            onPointerOver={(e) => {
              if (canPlaceCompanion) {
                e.stopPropagation();
                document.body.style.cursor = 'pointer';
              }
            }}
            onPointerOut={(e) => {
              document.body.style.cursor = 'default';
            }}
          >
            <planeGeometry args={[topWidth, cardHeight]} />
            <meshBasicMaterial transparent opacity={0} />
          </mesh>
        </>
      )}
      
      {/* 丝绸/翡翠/肉蔻/人参货物卡片的装饰层（位置圆圈等） */}
      {useTerryCloth && silkOverlayTexture && (
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[topWidth, cardHeight]} />
          <meshStandardMaterial 
            map={silkOverlayTexture} 
            transparent 
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
      
      {/* 非丝绸/翡翠/肉蔻/人参货物卡片 - 使用 Canvas 纹理，梯形样式 */}
      {!useTerryCloth && (
        <>
          {/* 卡片主体 - 梯形 */}
          <TrapezoidPlane 
            topWidth={topWidth} 
            bottomWidth={bottomWidth}
            height={cardHeight} 
            topRadius={topRadius} 
            bottomRadius={bottomRadius}
            position={[0, 0, 0]}
            color="#ffffff"
          />
          
          {/* 卡片纹理 - 梯形 */}
          <mesh 
            ref={meshRef}
            castShadow
            onClick={handleClick}
            onPointerOver={(e) => {
              if (canPlaceCompanion) {
                e.stopPropagation();
                document.body.style.cursor = 'pointer';
              }
            }}
            onPointerOut={(e) => {
              document.body.style.cursor = 'default';
            }}
          >
            <planeGeometry args={[topWidth, cardHeight]} />
            <meshStandardMaterial 
              map={texture} 
              transparent 
              side={THREE.DoubleSide}
              roughness={0.8}
            />
          </mesh>
        </>
      )}
    </group>
  );
};

const Ship3D = ({ ship, position, index, cargoCard, onDrop, onRemoveCargo, gamePhase, onPlaceCompanion, onRemoveCompanion, selectingCompanion, hasPlacedCompanion, currentPlacingPlayerId }) => {
  const groupRef = useRef();
  const [isDragOver, setIsDragOver] = useState(false);
  
  // 是否可以移除货物（只在货物放置阶段允许）
  const canRemoveCargo = gamePhase === 'setup' && cargoCard && onRemoveCargo;
  
  // 是否可以放置同伙（选中了小兵或已放置未确认，且有货物卡片）
  const canPlaceCompanion = gamePhase === 'placingCompanions' && (selectingCompanion || hasPlacedCompanion) && cargoCard;
  
  // 加载 FBX 模型
  const fbx = useFBX('/models/board.fbx');
  
  // 加载木头材质 GLTF
  const woodGltf = useGLTF('/material/wood/weathered_planks_4k.gltf');
  
  // 为每艘船克隆模型
  const shipModel = useMemo(() => {
    if (!fbx) return null;
    
    // 克隆模型
    const cloned = fbx.clone();
    
    // 计算边界框
    const box = new THREE.Box3().setFromObject(cloned);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    
    // 缩放到宽度1.5
    const targetWidth = 1.5;
    const scale = targetWidth / size.x;
    cloned.scale.setScalar(scale);
    
    // 居中
    cloned.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    
    // 获取木头材质（带纹理）
    let woodMaterial = null;
    if (woodGltf && woodGltf.scene) {
      woodGltf.scene.traverse((child) => {
        if (child.isMesh && child.material) {
          // 克隆材质，保留纹理引用
          woodMaterial = child.material.clone();
          woodMaterial.side = THREE.DoubleSide;
          // 通过自发光提亮材质
          woodMaterial.emissive = new THREE.Color(0x6B5344);
          woodMaterial.emissiveIntensity = 0.45;
        }
      });
    }
    
    // 设置阴影，应用木头材质
    cloned.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        // 如果有木头材质则使用，否则使用默认木头效果
        if (woodMaterial) {
          child.material = woodMaterial;
        } else {
          child.material = new THREE.MeshStandardMaterial({
            color: 0xDEB887,
            roughness: 0.85,
            metalness: 0.0,
            emissive: 0x3D2817,
            emissiveIntensity: 0.05,
          });
        }
      }
    });
    
    return cloned;
  }, [fbx, woodGltf]);

  useFrame((state) => {
    if (groupRef.current) {
      const time = state.clock.getElapsedTime();
      groupRef.current.position.y = position[1] + Math.sin(time * 0.5 + index) * 0.08;
      groupRef.current.rotation.z = Math.sin(time * 0.4 + index) * 0.03;
      groupRef.current.rotation.x = Math.cos(time * 0.3 + index) * 0.03;
    }
  });

  const handleShipClick = (e) => {
    // 如果正在选择放置小兵位置，不处理船只点击
    if (canPlaceCompanion) return;
    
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

  return (
    <group ref={groupRef} position={position} onClick={handleShipClick}>
      {/* FBX 船只模型 */}
      {shipModel && (
        <primitive object={shipModel} />
      )}

      {/* 船头旗帜 - 显示总分 */}
      {cargoCard && (
        <ValueFlag totalValue={cargoCard.totalValue} color={cargoCard.color} cargo={cargoCard.id} />
      )}

      {/* 货物卡片 */}
      {cargoCard && (
        <group position={[0, 0.35, 0]}>
          <CargoCardTexture 
            cargo={cargoCard} 
            canPlaceCompanion={canPlaceCompanion}
            placedPositions={ship.companions?.map(c => c.positionIndex) || []}
            onPositionClick={onPlaceCompanion}
            shipId={ship.id}
          />
          
          {/* 同伙放置位置 - 显示已放置的3D棋子 */}
          {ship.companions && ship.companions.length > 0 && ship.companions.map((companion, idx) => {
            const posIndex = companion.positionIndex;
            
            // 位置分数Y坐标计算 - 与drawCargoCard中的布局一致
            const baseHeight = 200;
            const topPadding = 15;
            const bottomPadding = 8;
            
            // 翡翠特殊处理
            const isJade = cargoCard.icon === 'jade';
            const posR = isJade ? 14 : 18;
            const posGap = isJade ? 3 : 5;
            const posCount = cargoCard.positions.length;
            const totalCircleHeight = posCount * posR * 2 + (posCount - 1) * posGap;
            const availableHeight = baseHeight - topPadding - bottomPadding;
            const posStartY = topPadding + (availableHeight - totalCircleHeight) / 2 + posR;
            
            const baseY = posStartY + posIndex * (posR * 2 + posGap);
            
            // 3D坐标转换：baseHeight(200)对应3D卡片高度3.4
            // 卡片顶部Z = -0.4 + 1.7 = 1.3，底部Z = -0.4 - 1.7 = -2.1
            const cardTopZ = 1.3;
            const zOffset = cardTopZ - (baseY / baseHeight) * 3.4;
            
            // Y位置：卡片mesh在Y=-0.15，小兵站在卡片表面
            const yOffset = -0.15;
            
            return (
              <group key={`companion-${companion.playerId}-${posIndex}`} position={[0, yOffset, zOffset]}>
                <PlacedCompanion3D 
                  position={[0, 0, 0]}
                  playerColor={companion.color}
                  isSilver={companion.playerId === 4}
                />
              </group>
            );
          })}
          
        </group>
      )}

      {/* 拖放区域 - 货物卡片拖放和点击放置小兵 */}
      <Html position={[0, 0.3, -0.4]} center>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            const cargoData = e.dataTransfer.getData('cargoCard');
            if (cargoData && onDrop) {
              const cargo = JSON.parse(cargoData);
              onDrop(cargo.id, ship.id);
            }
            setIsDragOver(false);
          }}
          onClick={(e) => {
            // 移除货物
            if (canRemoveCargo && onRemoveCargo) {
              onRemoveCargo(ship.id);
              return;
            }
            
            // 放置小兵
            if (canPlaceCompanion && cargoCard && onPlaceCompanion) {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickY = e.clientY - rect.top;
              const height = rect.height;
              
              // 点击位置相对于Html元素高度的比值
              const relativeY = clickY / height;
              
              // 位置分数Y坐标计算 - 与drawCargoCard中的布局一致
              const baseHeight = 200;
              const topPadding = 15;
              const bottomPadding = 8;
              
              // 翡翠特殊处理
              const isJade = cargoCard.icon === 'jade';
              const posR = isJade ? 14 : 18;
              const posGap = isJade ? 3 : 5;
              const posCount = cargoCard.positions.length;
              const totalCircleHeight = posCount * posR * 2 + (posCount - 1) * posGap;
              const availableHeight = baseHeight - topPadding - bottomPadding;
              const posStartY = topPadding + (availableHeight - totalCircleHeight) / 2 + posR;
              
              // 计算相对位置 (相对于baseHeight 200)
              const positionRelativeYs = cargoCard.positions.map((_, idx) => {
                const baseY = posStartY + idx * (posR * 2 + posGap);
                return baseY / baseHeight;
              });
              
              // 找出最近的位置
              const placedPositions = ship.companions?.map(c => c.positionIndex) || [];
              let closestIdx = -1;
              let minDist = Infinity;
              const clickTolerance = 0.12;
              
              positionRelativeYs.forEach((posY, idx) => {
                if (placedPositions.includes(idx)) return;
                const dist = Math.abs(relativeY - posY);
                if (dist < minDist && dist < clickTolerance) {
                  minDist = dist;
                  closestIdx = idx;
                }
              });
              
              if (closestIdx >= 0) {
                console.log('Html click - placing companion at position:', closestIdx);
                onPlaceCompanion(ship.id, closestIdx);
              }
            }
          }}
          style={{
            width: '150px',
            height: '340px',
            background: 'transparent',
            pointerEvents: 'auto',
            cursor: canRemoveCargo ? 'pointer' : (canPlaceCompanion ? 'pointer' : 'default'),
          }}
        />
      </Html>

      {/* 拖放高亮 - 3D平面贴合甲板 */}
      {isDragOver && (
        <mesh position={[0, -0.1, -0.4]} rotation={[-Math.PI / 2, 0, Math.PI]}>
          <planeGeometry args={[1.5, 3.4]} />
          <meshBasicMaterial color="#4CAF50" transparent opacity={0.5} />
        </mesh>
      )}
    </group>
  );
};

export default Ship3D;
