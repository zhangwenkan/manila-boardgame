import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Sky } from 'three/examples/jsm/objects/Sky.js';

const Sky3D = ({ 
  turbidity = 10, 
  rayleigh = 2, 
  mieCoefficient = 0.005, 
  mieDirectionalG = 0.8,
  sunElevation = 2,
  sunAzimuth = 180,
}) => {
  const skyRef = useRef();
  const { gl, scene } = useThree();
  
  useEffect(() => {
    const sky = new Sky();
    sky.scale.setScalar(10000);
    scene.add(sky);
    skyRef.current = sky;
    
    const uniforms = sky.material.uniforms;
    uniforms['turbidity'].value = turbidity;
    uniforms['rayleigh'].value = rayleigh;
    uniforms['mieCoefficient'].value = mieCoefficient;
    uniforms['mieDirectionalG'].value = mieDirectionalG;
    
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    
    const phi = THREE.MathUtils.degToRad(90 - sunElevation);
    const theta = THREE.MathUtils.degToRad(sunAzimuth);
    const sunPosition = new THREE.Vector3();
    sunPosition.setFromSphericalCoords(1, phi, theta);
    
    uniforms['sunPosition'].value.copy(sunPosition);
    
    const renderTarget = pmremGenerator.fromScene(sky);
    scene.environment = renderTarget.texture;
    
    return () => {
      scene.remove(sky);
      sky.geometry.dispose();
      sky.material.dispose();
      renderTarget.dispose();
      pmremGenerator.dispose();
    };
  }, [gl, scene, turbidity, rayleigh, mieCoefficient, mieDirectionalG, sunElevation, sunAzimuth]);
  
  return null;
};

export default Sky3D;
