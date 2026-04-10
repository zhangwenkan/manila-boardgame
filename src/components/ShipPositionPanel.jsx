import { useState } from 'react';
import useGameStore from '../store/gameStore';
import boat from '../assets/boat.svg';

const ShipPositionPanel = ({ ships, onConfirm }) => {
  const cargoCards = useGameStore(state => state.cargoCards);
  const setShipStartPosition = useGameStore(state => state.setShipStartPosition);
  
  const [positions, setPositions] = useState({
    1: ships.find(s => s.id === 1)?.position || 0,
    2: ships.find(s => s.id === 2)?.position || 0,
    3: ships.find(s => s.id === 3)?.position || 0,
  });
  const [animating, setAnimating] = useState({});

  const totalPosition = positions[1] + positions[2] + positions[3];
  const isValidTotal = totalPosition === 9;

  const getMaxAllowedPosition = (shipId) => {
    const otherShipsTotal = Object.entries(positions)
      .filter(([id]) => parseInt(id) !== shipId)
      .reduce((sum, [, pos]) => sum + pos, 0);
    return Math.min(9 - otherShipsTotal, 5);
  };

  const isPositionAvailable = (shipId, pos) => {
    return pos <= getMaxAllowedPosition(shipId);
  };

  const handlePositionChange = (shipId, newPosition) => {
    if (newPosition === positions[shipId]) return;
    
    setAnimating(prev => ({ ...prev, [shipId]: true }));
    setPositions(prev => ({
      ...prev,
      [shipId]: newPosition,
    }));
    setShipStartPosition(shipId, newPosition);
    
    setTimeout(() => {
      setAnimating(prev => ({ ...prev, [shipId]: false }));
    }, 400);
  };

  const getCargoInfo = (ship) => {
    if (!ship || !ship.cargo) return { icon: '', name: '' };
    const cargoCard = cargoCards.find(c => c.id === ship.cargo);
    if (!cargoCard) return { icon: '', name: '' };
    const iconMap = {
      'jade': '🟢',
      'nutmeg': '🌰',
      'ginseng': '🌿',
      'silk': '🧵',
    };
    return {
      icon: iconMap[cargoCard.id] || (cargoCard.icon === 'jade' ? '🟢' : cargoCard.icon),
      name: cargoCard.name
    };
  };

  const renderShipIcon = (ship) => {
    const cargo = getCargoInfo(ship);
    return (
      <div style={{
        position: 'relative',
        width: '48px',
        height: '32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <img 
          src={boat} 
          alt={`boat`}
          style={{
            width: '48px',
            height: '32px',
            position: 'absolute',
            pointerEvents: 'none',
          }}
        />
        <div style={{
          position: 'absolute',
          zIndex: 1,
          fontSize: '10px',
          top: '0',
          right: '0',
          filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.4))',
        }}>
          {cargo.icon}
        </div>
      </div>
    );
  };

  return (
    <div style={{
      position: 'absolute',
      width: '300px',
      right: '20px',
      bottom: '20px',
      pointerEvents: 'auto',
      zIndex: 100,
    }}>
      <div style={{
        background: 'rgba(25, 118, 210, 0.95)',
        borderRadius: '15px',
        padding: '15px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
        border: '3px solid #1565C0',
      }}>
        <div style={{
          color: '#FFF',
          fontSize: '14px',
          fontWeight: 'bold',
          textAlign: 'center',
          marginBottom: '12px',
        }}>
          设置起点
        </div>

        {[...ships].reverse().map(ship => (
          <div key={ship.id} style={{ marginBottom: '6px' }}>
            <div style={{
              position: 'relative',
              height: '36px',
              background: 'linear-gradient(180deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 100%)',
              borderRadius: '10px',
              overflow: 'hidden',
              display: 'flex',
            }}>
              {[0, 1, 2, 3, 4, 5].map(pos => {
                const isAvailable = isPositionAvailable(ship.id, pos);
                const isSelected = positions[ship.id] === pos;
                return (
                  <div
                    key={pos}
                    onClick={() => isAvailable && handlePositionChange(ship.id, pos)}
                    style={{
                      flex: 1,
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: isAvailable ? 'pointer' : 'not-allowed',
                      transition: 'background 0.2s',
                      borderRight: pos < 5 ? '1px dashed rgba(255,255,255,0.2)' : 'none',
                      position: 'relative',
                      zIndex: 10,
                      background: !isAvailable ? 'rgba(0,0,0,0.3)' : 'transparent',
                    }}
                    onMouseEnter={(e) => {
                      if (isAvailable) {
                        e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (isAvailable) {
                        e.currentTarget.style.background = 'transparent';
                      }
                    }}
                  />
                );
              })}

              <div style={{
                position: 'absolute',
                top: '2px',
                left: 0,
                right: 0,
                height: '32px',
                pointerEvents: 'none',
                zIndex: 5,
              }}>
                <div style={{
                  position: 'absolute',
                  left: `calc((100% / 6) * ${positions[ship.id]} + 100% / 12 - 24px)`,
                  transition: animating[ship.id] 
                    ? 'left 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
                    : 'left 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
                  filter: animating[ship.id] 
                    ? `drop-shadow(0 0 12px ${ship.color}) drop-shadow(0 0 4px #fff)` 
                    : 'drop-shadow(0 3px 6px rgba(0,0,0,0.4))',
                  transform: animating[ship.id] ? 'scale(1.1)' : 'scale(1)',
                }}>
                  {renderShipIcon(ship)}
                </div>
              </div>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-around',
              padding: '2px 0',
            }}>
              {[0, 1, 2, 3, 4, 5].map(pos => {
                const isAvailable = isPositionAvailable(ship.id, pos);
                const isSelected = positions[ship.id] === pos;
                return (
                  <span key={pos} style={{
                    color: isSelected ? '#FFD54F' 
                         : isAvailable ? 'rgba(255,255,255,0.5)' 
                         : 'rgba(255,255,255,0.15)',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    transition: 'color 0.2s',
                    width: 'calc(100% / 6)',
                    textAlign: 'center',
                    textDecoration: !isAvailable ? 'line-through' : 'none',
                  }}>
                    {pos}
                  </span>
                );
              })}
            </div>
          </div>
        ))}

        <button
          onClick={onConfirm}
          disabled={!isValidTotal}
          style={{
            width: '100%',
            padding: '10px',
            background: isValidTotal 
              ? 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)'
              : 'linear-gradient(135deg, #9E9E9E 0%, #616161 100%)',
            color: '#FFF',
            border: 'none',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: 'bold',
            cursor: isValidTotal ? 'pointer' : 'not-allowed',
            marginTop: '10px',
          }}
        >
          {isValidTotal ? '✓ 确认起航' : `${totalPosition}/9`}
        </button>
      </div>
    </div>
  );
};

export default ShipPositionPanel;
