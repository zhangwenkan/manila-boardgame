import { useState, useRef, useEffect } from 'react';
import useGameStore from '../store/gameStore';
import AvatarIcon from './AvatarIcon';
import CompanionPanel3D from './CompanionPanel3D';

const BlackMarketPriceTable = ({ marketPrices }) => {
  const cargoTypes = [
    { id: 'jade', name: '翡翠', color: '#1a1a1a', icon: '💎' },
    { id: 'ginseng', name: '人参', color: '#FFD700', icon: '🌿' },
    { id: 'nuts', name: '坚果', color: '#4CAF50', icon: '🌰' },
    { id: 'silk', name: '丝绸', color: '#2196F3', icon: '🧵' },
  ];

  const priceLevels = [0, 5, 10, 20, 30];

  return (
    <div style={{
      background: 'linear-gradient(145deg, #3E2723 0%, #5D4037 50%, #4E342E 100%)',
      borderRadius: '12px',
      padding: '15px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255,255,255,0.1)',
      border: '3px solid #8D6E63',
      minWidth: '240px',
    }}>
      <div style={{
        textAlign: 'center',
        marginBottom: '12px',
        paddingBottom: '8px',
        borderBottom: '2px solid #8D6E63',
      }}>
        <span style={{
          color: '#FFD54F',
          fontSize: '16px',
          fontWeight: 'bold',
          textShadow: '0 2px 4px rgba(0,0,0,0.5)',
        }}>
          📊 黑市价格表
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          marginBottom: '4px',
        }}>
          <div style={{ width: '50px' }} />
          {priceLevels.slice().reverse().map(price => (
            <div key={price} style={{
              flex: 1,
              textAlign: 'center',
              color: '#BCAAA4',
              fontSize: '11px',
              fontWeight: 'bold',
            }}>
              {price}
            </div>
          ))}
        </div>

        {cargoTypes.map(cargo => (
          <div key={cargo.id} style={{
            display: 'flex',
            alignItems: 'center',
            background: 'rgba(0,0,0,0.2)',
            borderRadius: '6px',
            padding: '4px',
          }}>
            <div style={{
              width: '50px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}>
              <span style={{ fontSize: '14px' }}>{cargo.icon}</span>
              <span style={{
                color: cargo.color === '#1a1a1a' ? '#fff' : cargo.color,
                fontSize: '10px',
                fontWeight: 'bold',
                textShadow: '0 1px 2px rgba(0,0,0,0.8)',
              }}>
                {cargo.name}
              </span>
            </div>
            
            {priceLevels.slice().reverse().map(price => {
              const currentPrice = marketPrices?.[cargo.id] ?? 0;
              const isActive = currentPrice === price;
              return (
                <div key={price} style={{
                  flex: 1,
                  height: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: isActive 
                    ? `linear-gradient(145deg, ${cargo.color}, ${cargo.color}dd)`
                    : 'rgba(255,255,255,0.05)',
                  borderRadius: '4px',
                  margin: '0 2px',
                  boxShadow: isActive 
                    ? `0 0 10px ${cargo.color}80, inset 0 1px 0 rgba(255,255,255,0.3)`
                    : 'none',
                  transition: 'all 0.3s ease',
                  border: isActive ? `2px solid #fff` : '2px solid transparent',
                }}>
                  {isActive && (
                    <div style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      background: '#fff',
                      boxShadow: `0 0 8px ${cargo.color}`,
                    }} />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

const GameUI = () => {
  const players = useGameStore(state => state.players);
  const ships = useGameStore(state => state.ships);
  const ports = useGameStore(state => state.ports);
  const currentPlayer = useGameStore(state => state.currentPlayer);
  const gamePhase = useGameStore(state => state.gamePhase);
  const dice = useGameStore(state => state.dice);
  const auction = useGameStore(state => state.auction);
  const cargoCards = useGameStore(state => state.cargoCards);
  const marketPrices = useGameStore(state => state.marketPrices);
  const placingCompanionPlayer = useGameStore(state => state.placingCompanionPlayer);
  const selectingCompanion = useGameStore(state => state.selectingCompanion);
  const hasPlacedCompanion = useGameStore(state => state.hasPlacedCompanion);
  const costAnimation = useGameStore(state => state.costAnimation);
  
  const placeBid = useGameStore(state => state.placeBid);
  const endAuction = useGameStore(state => state.endAuction);
  const nextPlayer = useGameStore(state => state.nextPlayer);
  const setGamePhase = useGameStore(state => state.setGamePhase);
  const updateMarketPrices = useGameStore(state => state.updateMarketPrices);
  const nextPlacingPlayer = useGameStore(state => state.nextPlacingPlayer);
  const setSelectingCompanion = useGameStore(state => state.setSelectingCompanion);
  const confirmCompanionPlacement = useGameStore(state => state.confirmCompanionPlacement);
  const clearCostAnimation = useGameStore(state => state.clearCostAnimation);

  const [bidAmount, setBidAmount] = useState(10);
  const [showCostAnimation, setShowCostAnimation] = useState(false);

  const handlePlaceBid = () => {
    placeBid(currentPlayer + 1, bidAmount);
  };

  const handleEndAuction = () => {
    endAuction();
    nextPlayer();
  };

  const handleNextPlayer = () => {
    nextPlayer();
    setGamePhase('setup');
  };

  const handleUpdateMarket = () => {
    updateMarketPrices();
  };

  const handleSelectCompanion = () => {
    setSelectingCompanion(!selectingCompanion);
  };

  const handleSkipPlayer = () => {
    nextPlacingPlayer();
  };

  const handleConfirmPlacement = () => {
    confirmCompanionPlacement();
  };

  useEffect(() => {
    if (costAnimation) {
      setShowCostAnimation(true);
      const timer = setTimeout(() => {
        setShowCostAnimation(false);
        clearCostAnimation();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [costAnimation, clearCostAnimation]);

  const currentPlayerData = players[currentPlayer];
  const isPlacingCompanions = gamePhase === 'placingCompanions';
  const currentPlacingPlayer = players[placingCompanionPlayer];

  return (
    <>
      <style>
        {`
          @keyframes costFloat {
            0% {
              opacity: 1;
              transform: translateY(0);
            }
            100% {
              opacity: 0;
              transform: translateY(-30px);
            }
          }
        `}
      </style>
      
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        padding: '20px',
        boxSizing: 'border-box',
        zIndex: 10,
      }}>
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        pointerEvents: 'auto',
        display: 'flex',
        gap: '15px',
        alignItems: 'flex-start',
      }}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          borderRadius: '15px',
          padding: '15px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
          minWidth: '220px',
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#333', fontSize: '18px' }}>
            玩家信息
          </h3>
          {players.map((player, index) => (
            <div 
              key={player.id}
              style={{
                padding: '10px',
                margin: '8px 0',
                borderRadius: '12px',
                background: index === currentPlayer 
                  ? `linear-gradient(135deg, ${player.color} 0%, ${player.color}cc 100%)`
                  : 'rgba(0,0,0,0.05)',
                color: index === currentPlayer ? '#fff' : '#333',
                fontWeight: index === currentPlayer ? 'bold' : 'normal',
                border: index === currentPlayer ? `2px solid ${player.color}` : '2px solid transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                transition: 'all 0.3s ease',
              }}
            >
              <AvatarIcon avatar={player.avatar} color={player.color} size={36} />
              
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', fontWeight: 'bold' }}>
                  {player.name}
                </div>
                <div style={{ 
                  fontSize: '12px', 
                  opacity: 0.9,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  position: 'relative',
                }}>
                  <span>{player.money}💰</span>
                  {showCostAnimation && costAnimation?.playerId === player.id && (
                    <span 
                      key={costAnimation.startTime}
                      style={{
                        position: 'absolute',
                        left: '0',
                        top: '-20px',
                        color: '#FF4444',
                        fontWeight: 'bold',
                        fontSize: '16px',
                        animation: 'costFloat 1.5s ease-out forwards',
                        textShadow: '0 0 5px rgba(255,0,0,0.5)',
                      }}
                    >
                      -{costAnimation.amount}💰
                    </span>
                  )}
                  <span>🏴‍☠️×{player.companions}</span>
                </div>
              </div>
              
              {isPlacingCompanions && placingCompanionPlayer === index && (
                <CompanionPanel3D
                  currentPlacingPlayer={player}
                  selectingCompanion={selectingCompanion}
                  hasPlacedCompanion={hasPlacedCompanion}
                  onSelectCompanion={handleSelectCompanion}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <div style={{
        position: 'absolute',
        top: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        pointerEvents: 'auto',
      }}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          borderRadius: '15px',
          padding: '15px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
          textAlign: 'center',
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#333', fontSize: '18px' }}>
            游戏阶段: {gamePhase === 'setup' ? '准备货物' : 
                      gamePhase === 'settingStart' ? '设置船只起点' : 
                      gamePhase === 'placingCompanions' ? '放置同伙' : 
                      gamePhase === 'bidding' ? '拍卖中' : 
                      gamePhase === 'moving' ? '移动中' : '结束'}
          </h3>
          {gamePhase === 'setup' && (
            <div style={{
              color: '#666',
              fontSize: '14px',
              marginTop: '5px',
            }}>
              将货物卡片拖放到船上
            </div>
          )}
          {gamePhase === 'settingStart' && (
            <>
              <div style={{
                color: '#666',
                fontSize: '14px',
                marginTop: '5px',
                marginBottom: '10px',
              }}>
                拖动船只设置起点位置
              </div>
            </>
          )}
          {gamePhase === 'placingCompanions' && (
            <>
              <div style={{
                color: '#666',
                fontSize: '14px',
                marginTop: '5px',
              }}>
                {players[placingCompanionPlayer]?.name} 点击小兵选择放置位置
              </div>
              {selectingCompanion && (
                <div style={{
                  color: '#4CAF50',
                  fontSize: '12px',
                  marginTop: '3px',
                }}>
                  点击绿色圆圈放置，可随时修改位置
                </div>
              )}
            </>
          )}
          {gamePhase === 'moving' && dice.length > 0 && (
            <div style={{
              display: 'flex',
              gap: '10px',
              justifyContent: 'center',
              marginTop: '10px',
            }}>
              {dice.map((d, i) => (
                <div key={i} style={{
                  width: '50px',
                  height: '50px',
                  background: '#fff',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px',
                  fontWeight: 'bold',
                  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
                  border: '3px solid #ddd',
                }}>
                  {d}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        pointerEvents: 'auto',
      }}>
        <BlackMarketPriceTable marketPrices={marketPrices} />
      </div>

      {isPlacingCompanions && hasPlacedCompanion && (
        <>
          <div style={{
            position: 'absolute',
            bottom: '80px',
            left: '50%',
            transform: 'translateX(-50%)',
            pointerEvents: 'auto',
            zIndex: 10,
          }}>
            <button
              onClick={handleConfirmPlacement}
            style={{
              width: '70px',
              height: '70px',
              borderRadius: '50%',
              background: 'linear-gradient(145deg, #4CAF50 0%, #2E7D32 100%)',
              color: '#FFFFFF',
              border: '4px solid #81C784',
              fontSize: '36px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 6px 25px rgba(76, 175, 80, 0.5), inset 0 2px 0 rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s ease',
            }}
            onMouseOver={(e) => {
              e.target.style.transform = 'scale(1.1)';
              e.target.style.boxShadow = '0 8px 30px rgba(76, 175, 80, 0.6), inset 0 2px 0 rgba(255,255,255,0.2)';
            }}
            onMouseOut={(e) => {
              e.target.style.transform = 'scale(1)';
              e.target.style.boxShadow = '0 6px 25px rgba(76, 175, 80, 0.5), inset 0 2px 0 rgba(255,255,255,0.2)';
            }}
          >
            ✓
          </button>
          <div style={{
            textAlign: 'center',
            marginTop: '10px',
            color: '#fff',
            fontSize: '14px',
            textShadow: '0 1px 3px rgba(0,0,0,0.5)',
          }}>
            点击确认完成放置
          </div>
          </div>
        </>
      )}

      {auction.active && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(255, 255, 255, 0.98)',
          borderRadius: '20px',
          padding: '30px',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
          pointerEvents: 'auto',
          minWidth: '400px',
          zIndex: 1000,
        }}>
          <h2 style={{ margin: '0 0 20px 0', color: '#333', textAlign: 'center' }}>
            🏷️ 拍卖中: {auction.cargo?.name}
          </h2>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '10px', color: '#666' }}>
              出价金额:
            </label>
            <input
              type="number"
              value={bidAmount}
              onChange={(e) => setBidAmount(parseInt(e.target.value))}
              min="1"
              max={currentPlayerData?.money || 100}
              style={{
                width: '100%',
                padding: '10px',
                fontSize: '16px',
                border: '2px solid #ddd',
                borderRadius: '10px',
                boxSizing: 'border-box',
              }}
            />
          </div>
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 10px 0', color: '#666' }}>当前出价:</h4>
            {auction.bids.length === 0 ? (
              <div style={{ color: '#999', fontStyle: 'italic' }}>暂无出价</div>
            ) : (
              auction.bids.map((bid, index) => (
                <div key={index} style={{ padding: '8px', background: '#f5f5f5', borderRadius: '5px', marginBottom: '5px' }}>
                  玩家 {bid.playerId}: {bid.amount}💰
                </div>
              ))
            )}
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={handlePlaceBid}
              disabled={bidAmount > currentPlayerData?.money}
              style={{
                flex: 1,
                padding: '12px',
                background: '#4CAF50',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                cursor: bidAmount <= currentPlayerData?.money ? 'pointer' : 'not-allowed',
                fontSize: '16px',
                opacity: bidAmount > currentPlayerData?.money ? 0.5 : 1,
              }}
            >
              出价
            </button>
            <button
              onClick={handleEndAuction}
              style={{
                flex: 1,
                padding: '12px',
                background: '#FF5722',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                cursor: 'pointer',
                fontSize: '16px',
              }}
            >
              结束拍卖
            </button>
          </div>
        </div>
      )}
    </div>
    </>
  );
};

export default GameUI;
