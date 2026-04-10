import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { Suspense, useEffect, useState, useRef } from 'react';
import gsap from 'gsap';
import * as THREE from 'three';
import Ship3D from './Ship3D';
import Port3D from './Port3D';
import WaterPlane from './WaterPlane';
import Sky3D from './Sky3D';
import Tree3D from './Tree3D';
import Workshop3D from './Workshop3D';
import Island3D from './Island3D';
import { Text } from '@react-three/drei';
import useGameStore from '../store/gameStore';
import CargoCard from './CargoCard';
import ShipPositionPanel from './ShipPositionPanel';

const CameraController = ({ gamePhase }) => {
  const { camera } = useThree();
  const controlsRef = useRef();
  
  useEffect(() => {
    if (gamePhase === 'placingCompanions') {
      gsap.to(camera.position, {
        x: 0,
        y: 18,
        z: 0,
        duration: 1.2,
        ease: 'power2.inOut',
      });
    } else {
      gsap.to(camera.position, {
        x: 0,
        y: 9,
        z: 22,
        duration: 1.2,
        ease: 'power2.inOut',
      });
    }
  }, [gamePhase, camera]);
  
  return null;
};

const GameBoard3D = () => {
  const ships = useGameStore(state => state.ships);
  const ports = useGameStore(state => state.ports);
  const players = useGameStore(state => state.players);
  const gamePhase = useGameStore(state => state.gamePhase);
  const cargoCards = useGameStore(state => state.cargoCards);
  const placingCompanionPlayer = useGameStore(state => state.placingCompanionPlayer);
  const selectingCompanion = useGameStore(state => state.selectingCompanion);
  const hasPlacedCompanion = useGameStore(state => state.hasPlacedCompanion);
  const workshopCompanions = useGameStore(state => state.workshopCompanions);
  
  const assignCargoToShip = useGameStore(state => state.assignCargoToShip);
  const removeCargoFromShip = useGameStore(state => state.removeCargoFromShip);
  const confirmCargoPlacement = useGameStore(state => state.confirmCargoPlacement);
  const confirmShipPositions = useGameStore(state => state.confirmShipPositions);
  const placeCompanion = useGameStore(state => state.placeCompanion);
  const removeCompanion = useGameStore(state => state.removeCompanion);
  const placeCompanionAtWorkshop = useGameStore(state => state.placeCompanionAtWorkshop);
  const removeCompanionFromWorkshop = useGameStore(state => state.removeCompanionFromWorkshop);
  
  const [draggingCard, setDraggingCard] = useState(null);

  const allShipsHaveCargo = ships.every(ship => ship.cargo !== null);
  const currentPlacingPlayer = players[placingCompanionPlayer];

  const getCargoCardForShip = (ship) => {
    if (!ship.cargo) return null;
    return cargoCards.find(c => c.id === ship.cargo);
  };

  const handleDrop = (cargoCardId, shipId) => {
    assignCargoToShip(cargoCardId, shipId);
    setDraggingCard(null);
  };

  const handleRemoveCargo = (shipId) => {
    removeCargoFromShip(shipId);
  };

  const handleDragStart = (card) => {
    setDraggingCard(card);
  };

  const handleDragEnd = () => {
    setDraggingCard(null);
  };

  const handleConfirmPlacement = () => {
    if (allShipsHaveCargo) {
      confirmCargoPlacement();
    }
  };

  const handleConfirmShipPositions = () => {
    confirmShipPositions();
  };

  const handlePlaceCompanion = (shipId, positionIndex) => {
    if (currentPlacingPlayer) {
      placeCompanion(shipId, positionIndex, currentPlacingPlayer.id);
    }
  };

  const handleRemoveCompanion = (shipId, positionIndex, playerId) => {
    removeCompanion(shipId, positionIndex, playerId);
  };

  const handlePlaceCompanionAtWorkshop = () => {
    if (currentPlacingPlayer) {
      placeCompanionAtWorkshop(currentPlacingPlayer.id);
    }
  };

  const handleRemoveCompanionFromWorkshop = (playerId) => {
    removeCompanionFromWorkshop(playerId);
  };

  const canPlaceAtWorkshop = gamePhase === 'placingCompanions' && workshopCompanions.length === 0;

  useEffect(() => {
    if (gamePhase === 'setup') {
      gsap.to({}, { duration: 0.5, onComplete: () => {} });
    }
  }, [gamePhase]);

  const unassignedCards = cargoCards.filter(card => !card.assignedShip);

  return (
    <div style={{ 
      width: '100%', 
      height: '100vh', 
      position: 'relative',
      zIndex: 1,
    }}>
      <Canvas shadows style={{ pointerEvents: 'auto' }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.5 }}>
        <PerspectiveCamera makeDefault position={[0, 9, 22]} fov={75} />
        <CameraController gamePhase={gamePhase} />
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={10}
          maxDistance={50}
          minPolarAngle={0.1}
          maxPolarAngle={Math.PI - 0.1}
          mouseButtons={{
            LEFT: 0,
            MIDDLE: 1,
            RIGHT: 2
          }}
        />

        <Sky3D 
          turbidity={10}
          rayleigh={2}
          mieCoefficient={0.005}
          mieDirectionalG={0.8}
          sunElevation={2}
          sunAzimuth={180}
        />

        <ambientLight intensity={0.4} color="#FFFFFF" />
        <directionalLight
          position={[5, 30, 10]}
          intensity={1.2}
          color="#FFFFFF"
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        <hemisphereLight
          intensity={0.4}
          skyColor="#87CEEB"
          groundColor="#8B7355"
        />

        <Suspense fallback={null}>
          <group rotation={[0, Math.PI, 0]}>
            <WaterPlane 
              width={6} 
              height={28} 
              waterColor={0x001e0f}
              sunColor={0xffffff}
              distortionScale={3.7}
              sunElevation={2}
              sunAzimuth={180}
            />

            {[...Array(14)].map((_, index) => {
              const y = -12 + index * 2;
              return (
                <group key={`lane-${index}`}>
                  <mesh position={[0, 0.05, y]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[7, 0.08]} />
                    <meshStandardMaterial color="#0288D1" opacity={0.3} transparent />
                  </mesh>

                  <mesh position={[-3.8, 0.08, y]} castShadow>
                    <circleGeometry args={[0.4, 32]} />
                    <meshStandardMaterial color="#FFFFFF" />
                  </mesh>

                  <Text
                    position={[-3.8, 0.2, y]}
                    fontSize={0.35}
                    color="#000000"
                    anchorX="center"
                    anchorY="middle"
                    rotation={[0, Math.PI, 0]}
                  >
                    {index}
                  </Text>
                </group>
              );
            })}

            <mesh position={[-3, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
              <planeGeometry args={[0.1, 26]} />
              <meshStandardMaterial color="#0288D1" opacity={0.4} transparent />
            </mesh>
            <mesh position={[3, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
              <planeGeometry args={[0.1, 26]} />
              <meshStandardMaterial color="#0288D1" opacity={0.4} transparent />
            </mesh>

            <Tree3D position={[6.6, 0.3, -11]} scale={0.01} rotation={[0, Math.PI / -1, 0]} />
            <Tree3D position={[8.2, 0.3, -13.6]} scale={0.01} rotation={[0, Math.PI / 3, 0]} modelPath="/models/tree2.fbx" />
            <Island3D position={[8, 2, -12]} scale={3} rotation={[0, Math.PI / -1.8, 0]} />
                   
            <Workshop3D position={[-12, 0.5, 12]} scale={0.05} rotation={[0, Math.PI / 1.7, 0]} />
            
            <Text
              position={[-12, 1.8, 12]}
              fontSize={0.6}
              color="#FFD700"
              anchorX="center"
              anchorY="middle"
              rotation={[-Math.PI / 2, 0, Math.PI / 1.7]}
            >
              4/6
            </Text>
            
            {gamePhase === 'placingCompanions' && (
              <group position={[-6, 0.1, 9]}>
                <mesh 
                  rotation={[-Math.PI / 2, 0, 0]}
                  onClick={canPlaceAtWorkshop ? handlePlaceCompanionAtWorkshop : undefined}
                  onPointerOver={(e) => {
                    if (canPlaceAtWorkshop) {
                      e.stopPropagation();
                      document.body.style.cursor = 'pointer';
                    }
                  }}
                  onPointerOut={() => {
                    document.body.style.cursor = 'default';
                  }}
                >
                  <circleGeometry args={[0.3, 32]} />
                  <meshStandardMaterial 
                    color={canPlaceAtWorkshop ? "#4CAF50" : "#9E9E9E"}
                    transparent 
                    opacity={canPlaceAtWorkshop ? 0.7 : 0.5}
                    emissive={canPlaceAtWorkshop ? "#4CAF50" : "#757575"}
                    emissiveIntensity={canPlaceAtWorkshop ? 0.3 : 0.1}
                  />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
                  <ringGeometry args={[0.28, 0.32, 32]} />
                  <meshStandardMaterial color={canPlaceAtWorkshop ? "#2E7D32" : "#616161"} />
                </mesh>
              </group>
            )}
            
            {workshopCompanions.map((companion, index) => {
              const baseRadius = 0.3;
              const baseHeight = 0.05;
              const bodyTopRadius = baseRadius * 0.5;
              const bodyBottomRadius = baseRadius * 0.7;
              const bodyHeight = baseRadius * 1.0;
              const headRadius = baseRadius * 0.45;
              const color = companion.color;
              
              return (
                <group key={`workshop-companion-${companion.playerId}`} position={[-6, 0.15, 9]}>
                  <mesh castShadow position={[0, baseHeight / 2, 0]}>
                    <cylinderGeometry args={[baseRadius, baseRadius, baseHeight, 32]} />
                    <meshStandardMaterial color={color} roughness={0.4} metalness={0.1} />
                  </mesh>

                  <mesh castShadow position={[0, baseHeight + bodyHeight / 2, 0]}>
                    <cylinderGeometry args={[bodyTopRadius, bodyBottomRadius, bodyHeight, 32]} />
                    <meshStandardMaterial color={color} roughness={0.4} metalness={0.1} />
                  </mesh>

                  <mesh position={[0, baseHeight + bodyHeight + headRadius * 0.8, 0]} castShadow>
                    <sphereGeometry args={[headRadius, 32, 32]} />
                    <meshStandardMaterial color={color} roughness={0.4} metalness={0.1} />
                  </mesh>

                  <mesh position={[0, baseHeight + bodyHeight + headRadius * 0.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[headRadius * 1.1, 0.006, 16, 32]} />
                    <meshStandardMaterial color="#FFD700" roughness={0.3} metalness={0.5} />
                  </mesh>

                  {gamePhase === 'placingCompanions' && currentPlacingPlayer?.id === companion.playerId && (
                    <mesh 
                      position={[0, baseHeight + bodyHeight / 2, 0]}
                      onClick={() => handleRemoveCompanionFromWorkshop(companion.playerId)}
                      onPointerOver={(e) => {
                        e.stopPropagation();
                        document.body.style.cursor = 'pointer';
                      }}
                      onPointerOut={() => {
                        document.body.style.cursor = 'default';
                      }}
                    >
                      <boxGeometry args={[baseRadius * 2, baseHeight + bodyHeight + headRadius * 2, baseRadius * 2]} />
                      <meshBasicMaterial transparent opacity={0} />
                    </mesh>
                  )}
                </group>
              );
            })}

            <group position={[0, 0, 13]}>
              <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
                <boxGeometry args={[10, 4, 0.2]} />
                <meshStandardMaterial color="#8D6E63" />
              </mesh>
              <mesh position={[0, 1.5, 0]} castShadow>
                <boxGeometry args={[3, 3, 2]} />
                <meshStandardMaterial color="#8D6E63" />
              </mesh>
              <mesh position={[0, 3.2, 0]} castShadow>
                <coneGeometry args={[2, 1, 4]} />
                <meshStandardMaterial color="#A1887F" />
              </mesh>
              <Text
                position={[0, 2, 1.1]}
                fontSize={0.45}
                color="#FFFFFF"
                anchorX="center"
                anchorY="middle"
                rotation={[0, Math.PI, 0]}
              >
                终点
              </Text>
            </group>

            {ships.map((ship, index) => {
              const y = -14.8 + ship.position * 2;
              const xOffset = (index - 1) * 2.5;
              const cargoCard = getCargoCardForShip(ship);
              return (
                <Ship3D
                  key={ship.id}
                  ship={ship}
                  position={[xOffset, 0.3, y]}
                  index={index}
                  cargoCard={cargoCard}
                  onDrop={handleDrop}
                  onRemoveCargo={handleRemoveCargo}
                  gamePhase={gamePhase}
                  onPlaceCompanion={handlePlaceCompanion}
                  onRemoveCompanion={handleRemoveCompanion}
                  selectingCompanion={selectingCompanion}
                  hasPlacedCompanion={hasPlacedCompanion}
                  currentPlacingPlayerId={currentPlacingPlayer?.id}
                />
              );
            })}
          </group>
        </Suspense>
      </Canvas>

      {gamePhase === 'settingStart' && (
        <ShipPositionPanel 
          ships={ships}
          onConfirm={handleConfirmShipPositions}
        />
      )}

      <div style={{
        position: 'absolute',
        right: '20px',
        bottom: '20px',
        pointerEvents: 'auto',
        zIndex: 100,
      }}>
        {gamePhase === 'setup' && unassignedCards.length > 0 && (
          <div style={{
            background: 'rgba(139, 90, 43, 0.95)',
            borderRadius: '15px',
            padding: '15px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
            border: '3px solid #5D4037',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}>
            <div style={{ 
              color: '#FFF8E1', 
              fontSize: '14px',
              textAlign: 'center',
              textShadow: '0 2px 4px rgba(0,0,0,0.3)',
            }}>
              📦 货物卡片
            </div>
            <div style={{
              display: 'flex',
              gap: '10px',
              flexDirection: 'row',
            }}>
              {unassignedCards.map(card => (
                <CargoCard 
                  key={card.id} 
                  cargo={card} 
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  isDragging={draggingCard?.id === card.id}
                />
              ))}
            </div>
            <button
              onClick={handleConfirmPlacement}
              disabled={!allShipsHaveCargo}
              style={{
                padding: '12px 24px',
                background: allShipsHaveCargo 
                  ? 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)'
                  : 'linear-gradient(135deg, #9E9E9E 0%, #616161 100%)',
                color: allShipsHaveCargo ? '#FFFFFF' : '#BDBDBD',
                border: allShipsHaveCargo ? '2px solid #81C784' : '2px solid #757575',
                borderRadius: '25px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: allShipsHaveCargo ? 'pointer' : 'not-allowed',
                boxShadow: allShipsHaveCargo 
                  ? '0 4px 15px rgba(76, 175, 80, 0.4)' 
                  : '0 2px 8px rgba(0, 0, 0, 0.2)',
                transition: 'all 0.3s ease',
                letterSpacing: '2px',
                textShadow: allShipsHaveCargo ? '0 1px 2px rgba(0,0,0,0.3)' : 'none',
              }}
              onMouseOver={(e) => {
                if (allShipsHaveCargo) {
                  e.target.style.transform = 'scale(1.05)';
                  e.target.style.boxShadow = '0 6px 20px rgba(76, 175, 80, 0.5)';
                }
              }}
              onMouseOut={(e) => {
                e.target.style.transform = 'scale(1)';
                e.target.style.boxShadow = allShipsHaveCargo 
                  ? '0 4px 15px rgba(76, 175, 80, 0.4)' 
                  : '0 2px 8px rgba(0, 0, 0, 0.2)';
              }}
            >
              ✓ 确定放置
            </button>
            {!allShipsHaveCargo && (
              <div style={{
                color: '#FFCC80',
                fontSize: '12px',
                textAlign: 'center',
                textShadow: '0 1px 2px rgba(0,0,0,0.3)',
              }}>
                请为所有船只分配货物
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default GameBoard3D;
