import { useEffect, useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';

const WaterPlane = ({ 
  width = 6, 
  height = 28, 
  waterColor = 0x001e0f,
  sunColor = 0xffffff,
  distortionScale = 3.7,
  sunElevation = 2,
  sunAzimuth = 180,
}) => {
  const waterRef = useRef();
  const { scene } = useThree();
  
  const sunPosition = useMemo(() => {
    const phi = THREE.MathUtils.degToRad(90 - sunElevation);
    const theta = THREE.MathUtils.degToRad(sunAzimuth);
    const sun = new THREE.Vector3();
    sun.setFromSphericalCoords(1, phi, theta);
    return sun;
  }, [sunElevation, sunAzimuth]);
  
  useEffect(() => {
    const waterGeometry = new THREE.PlaneGeometry(width, height);
    
    const water = new Water(waterGeometry, {
      textureWidth: 512,
      textureHeight: 512,
      waterNormals: new THREE.TextureLoader().load(
        'https://threejs.org/examples/textures/waternormals.jpg',
        (texture) => {
          texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        }
      ),
      sunDirection: new THREE.Vector3(),
      sunColor: sunColor,
      waterColor: waterColor,
      distortionScale: distortionScale,
      fog: scene.fog !== undefined,
    });
    
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -0.5, 0);
    
    scene.add(water);
    waterRef.current = water;
    
    return () => {
      scene.remove(water);
      water.geometry.dispose();
      water.material.dispose();
    };
  }, [scene, width, height, waterColor, sunColor, distortionScale]);
  
  useFrame(() => {
    if (waterRef.current) {
      waterRef.current.material.uniforms['sunDirection'].value.copy(sunPosition).normalize();
      waterRef.current.material.uniforms['time'].value += 1.0 / 60.0;
    }
  });
  
  return null;
};

export default WaterPlane;
