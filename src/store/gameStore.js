import { create } from 'zustand';

const useGameStore = create((set, get) => ({
  players: [
    { id: 1, name: '玩家1', money: 30, color: '#3D3D3D', avatar: 'captain', cargo: [], companions: 3 },
    { id: 2, name: '玩家2', money: 30, color: '#FF85C1', avatar: 'sailor', cargo: [], companions: 3 },
    { id: 3, name: '玩家3', money: 30, color: '#40E0FF', avatar: 'navigator', cargo: [], companions: 3 },
    { id: 4, name: '玩家4', money: 30, color: '#E8E8E8', avatar: 'merchant', cargo: [], companions: 3 },
  ],
  ships: [
    { id: 1, position: 0, cargo: null, owner: null, color: '#2E7D32', value: 24, companions: [] },
    { id: 2, position: 0, cargo: null, owner: null, color: '#1565C0', value: 30, companions: [] },
    { id: 3, position: 0, cargo: null, owner: null, color: '#E65100', value: 36, companions: [] },
  ],
  ports: [
    { id: 0, name: '起点', position: 0, type: 'start', side: 'center' },
    { id: 1, name: '河道1', position: 1, type: 'river', side: 'left' },
    { id: 2, name: '河道2', position: 2, type: 'river', side: 'right' },
    { id: 3, name: '河道3', position: 3, type: 'river', side: 'left' },
    { id: 4, name: '河道4', position: 4, type: 'river', side: 'right' },
    { id: 5, name: '河道5', position: 5, type: 'river', side: 'left' },
    { id: 6, name: '河道6', position: 6, type: 'river', side: 'right' },
    { id: 7, name: '河道7', position: 7, type: 'river', side: 'left' },
    { id: 8, name: '河道8', position: 8, type: 'river', side: 'right' },
    { id: 9, name: '河道9', position: 9, type: 'river', side: 'left' },
    { id: 10, name: '河道10', position: 10, type: 'river', side: 'right' },
    { id: 11, name: '河道11', position: 11, type: 'river', side: 'left' },
    { id: 12, name: '河道12', position: 12, type: 'river', side: 'right' },
    { id: 13, name: '终点', position: 13, type: 'end', side: 'center' },
  ],
  cargoCards: [
    { id: 'nutmeg', name: '肉豆蔻', totalValue: 24, positions: [2, 3, 4], color: '#D2691E', icon: '🌰', assignedShip: null },
    { id: 'ginseng', name: '人参', totalValue: 18, positions: [1, 2, 3], color: '#CD853F', icon: '🌿', assignedShip: null },
    { id: 'silk', name: '丝绸', totalValue: 30, positions: [3, 4, 5], color: '#4169E1', icon: '🧵', assignedShip: null },
    { id: 'jade', name: '翡翠', totalValue: 36, positions: [3, 4, 5, 5], color: '#2E8B57', icon: 'jade', assignedShip: null },
  ],
  cargoTypes: [
    { id: 1, name: '肉豆蔻', color: '#FFD700', value: [2, 3, 4, 5, 6] },
    { id: 2, name: '人参', color: '#FFB74D', value: [2, 3, 4, 5, 6] },
    { id: 3, name: '丝绸', color: '#2196F3', value: [2, 3, 4, 5, 6] },
    { id: 4, name: '翡翠', color: '#4CAF50', value: [2, 3, 4, 5, 6] },
  ],
  currentPlayer: 0,
  gamePhase: 'setup',
  placingCompanionPlayer: 0,
  dice: [1, 1, 1],
  selectedCargo: null,
  auction: {
    active: false,
    cargo: null,
    bids: [],
  },
  marketPrices: {
    jade: 0,
    ginseng: 0,
    nuts: 0,
    silk: 0,
  },
  selectingCompanion: true,
  hasPlacedCompanion: false,
  costAnimation: null,
  workshopCompanions: [],

  rollDice: () => set({
    dice: [
      Math.floor(Math.random() * 6) + 1,
      Math.floor(Math.random() * 6) + 1,
      Math.floor(Math.random() * 6) + 1,
    ],
    gamePhase: 'moving',
  }),

  moveShip: (shipId, newPosition) => set((state) => ({
    ships: state.ships.map(s => s.id === shipId ? { ...s, position: newPosition } : s),
  })),

  assignCargoToShip: (cargoCardId, shipId) => set((state) => {
    const cargoCard = state.cargoCards.find(c => c.id === cargoCardId);
    const ship = state.ships.find(s => s.id === shipId);
    
    if (!cargoCard || !ship) return state;
    
    let newCargoCards = [...state.cargoCards];
    let newShips = [...state.ships];
    
    if (cargoCard.assignedShip) {
      newShips = newShips.map(s => s.id === cargoCard.assignedShip ? { ...s, cargo: null } : s);
    }
    
    if (ship.cargo) {
      newCargoCards = newCargoCards.map(c => c.id === ship.cargo ? { ...c, assignedShip: null } : c);
    }
    
    newCargoCards = newCargoCards.map(c => c.id === cargoCardId ? { ...c, assignedShip: shipId } : c);
    newShips = newShips.map(s => s.id === shipId ? { ...s, cargo: cargoCardId } : s);
    
    return { cargoCards: newCargoCards, ships: newShips };
  }),

  removeCargoFromShip: (shipId) => set((state) => {
    const ship = state.ships.find(s => s.id === shipId);
    if (!ship || !ship.cargo) return state;
    
    return {
      cargoCards: state.cargoCards.map(c => c.id === ship.cargo ? { ...c, assignedShip: null } : c),
      ships: state.ships.map(s => s.id === shipId ? { ...s, cargo: null } : s),
    };
  }),

  loadCargo: (shipId, cargo) => set((state) => {
    const ship = state.ships.find(s => s.id === shipId);
    if (!ship || ship.cargo.length >= 3) return state;
    return {
      ships: state.ships.map(s => s.id === shipId ? { ...s, cargo: [...s.cargo, cargo] } : s),
    };
  }),

  unloadCargo: (shipId, portId) => set((state) => {
    const ship = state.ships.find(s => s.id === shipId);
    const port = state.ports.find(p => p.id === portId);
    if (!ship || !port || !ship.cargo || ship.cargo.length === 0) return state;
    
    const cargo = ship.cargo[ship.cargo.length - 1];
    const priceIndex = Math.min(ship.position, 4);
    const cargoType = state.cargoTypes.find(c => c.id === cargo.id);
    const value = cargoType ? cargoType.value[priceIndex] : 0;
    
    const owner = state.players.find(p => p.id === cargo.ownerId);
    
    return {
      ships: state.ships.map(s => s.id === shipId ? { ...s, cargo: s.cargo.slice(0, -1) } : s),
      players: owner ? state.players.map(p => p.id === owner.id ? { ...p, money: p.money + value } : p) : state.players,
    };
  }),

  startAuction: (cargo) => set({
    auction: { active: true, cargo, bids: [] },
    gamePhase: 'bidding',
  }),

  placeBid: (playerId, amount) => set((state) => {
    if (!state.auction.active) return state;
    return {
      auction: {
        ...state.auction,
        bids: [...state.auction.bids, { playerId, amount }],
      },
    };
  }),

  endAuction: () => set((state) => {
    if (state.auction.bids.length === 0) {
      return { auction: { active: false, cargo: null, bids: [] }, gamePhase: 'moving' };
    }
    
    const highestBid = state.auction.bids.reduce((a, b) => a.amount > b.amount ? a : b);
    const player = state.players.find(p => p.id === highestBid.playerId);
    
    if (!player) {
      return { auction: { active: false, cargo: null, bids: [] }, gamePhase: 'moving' };
    }
    
    return {
      players: state.players.map(p => p.id === player.id ? { ...p, money: p.money - highestBid.amount, cargo: [...p.cargo, state.auction.cargo] } : p),
      auction: { active: false, cargo: null, bids: [] },
      gamePhase: 'moving',
    };
  }),

  nextPlayer: () => set((state) => ({
    currentPlayer: (state.currentPlayer + 1) % state.players.length,
  })),

  setGamePhase: (phase) => set({ gamePhase: phase }),

  selectCargo: (cargo) => set({ selectedCargo: cargo }),

  updateMarketPrices: (cargoType) => set((state) => {
    if (!cargoType || state.marketPrices[cargoType] === undefined) return state;
    const priceLevels = [0, 5, 10, 20, 30];
    const currentIndex = priceLevels.indexOf(state.marketPrices[cargoType]);
    if (currentIndex < priceLevels.length - 1) {
      return {
        marketPrices: { ...state.marketPrices, [cargoType]: priceLevels[currentIndex + 1] },
      };
    }
    return state;
  }),

  increaseCargoPrice: (cargoType) => set((state) => {
    if (!cargoType || state.marketPrices[cargoType] === undefined) return state;
    const priceLevels = [0, 5, 10, 20, 30];
    const currentIndex = priceLevels.indexOf(state.marketPrices[cargoType]);
    if (currentIndex < priceLevels.length - 1) {
      return {
        marketPrices: { ...state.marketPrices, [cargoType]: priceLevels[currentIndex + 1] },
      };
    }
    return state;
  }),

  confirmCargoPlacement: () => set({ gamePhase: 'settingStart' }),

  setShipStartPosition: (shipId, position) => set((state) => ({
    ships: state.ships.map(s => s.id === shipId ? { ...s, position } : s),
  })),

  confirmShipPositions: () => set({ gamePhase: 'placingCompanions', placingCompanionPlayer: 0 }),

  placeCompanion: (shipId, positionIndex, playerId) => set((state) => {
    const ship = state.ships.find(s => s.id === shipId);
    const player = state.players.find(p => p.id === playerId);
    
    if (!ship || !player || player.companions <= 0) return state;
    
    let existingPlacement = null;
    state.ships.forEach(s => {
      const found = s.companions.find(c => c.playerId === playerId);
      if (found) existingPlacement = { shipId: s.id, companion: found };
    });
    
    let newShips = [...state.ships];
    let newPlayers = [...state.players];
    
    if (existingPlacement) {
      newShips = newShips.map(s => {
        if (s.id === existingPlacement.shipId) {
          return { ...s, companions: s.companions.filter(c => c.playerId !== playerId) };
        }
        return s;
      });
    }
    
    const existingCompanion = ship.companions.find(c => c.positionIndex === positionIndex);
    if (existingCompanion) return state;
    
    newShips = newShips.map(s => {
      if (s.id === shipId) {
        return { ...s, companions: [...s.companions, { playerId, positionIndex, color: player.color }] };
      }
      return s;
    });
    
    if (!existingPlacement) {
      newPlayers = newPlayers.map(p => p.id === playerId ? { ...p, companions: p.companions - 1 } : p);
    }
    
    return { ships: newShips, players: newPlayers, hasPlacedCompanion: true, selectingCompanion: false };
  }),

  removeCompanion: (shipId, positionIndex, playerId) => set((state) => {
    const ship = state.ships.find(s => s.id === shipId);
    const player = state.players.find(p => p.id === playerId);
    
    if (!ship) return state;
    
    const companionIndex = ship.companions.findIndex(c => c.positionIndex === positionIndex && c.playerId === playerId);
    if (companionIndex === -1) return state;
    
    return {
      ships: state.ships.map(s => {
        if (s.id === shipId) {
          return { ...s, companions: s.companions.filter((c, i) => i !== companionIndex) };
        }
        return s;
      }),
      players: player ? state.players.map(p => p.id === playerId ? { ...p, companions: p.companions + 1 } : p) : state.players,
    };
  }),

  placeCompanionAtWorkshop: (playerId) => set((state) => {
    const player = state.players.find(p => p.id === playerId);
    if (!player || player.companions <= 0) return state;
    
    const existingIndex = state.workshopCompanions.findIndex(c => c.playerId === playerId);
    
    let existingPlacement = null;
    state.ships.forEach(s => {
      const found = s.companions.find(c => c.playerId === playerId);
      if (found) existingPlacement = { shipId: s.id, companion: found };
    });
    
    if (state.workshopCompanions.length > 0 && existingIndex === -1) return state;
    
    let newShips = [...state.ships];
    let newPlayers = [...state.players];
    let newWorkshopCompanions = [...state.workshopCompanions];
    
    if (existingPlacement) {
      newShips = newShips.map(s => {
        if (s.id === existingPlacement.shipId) {
          return { ...s, companions: s.companions.filter(c => c.playerId !== playerId) };
        }
        return s;
      });
    }
    
    if (existingIndex !== -1) {
      newWorkshopCompanions = newWorkshopCompanions.filter(c => c.playerId !== playerId);
    }
    
    if (newWorkshopCompanions.length === 0) {
      newWorkshopCompanions.push({ playerId, color: player.color });
      
      if (existingIndex === -1 && !existingPlacement) {
        newPlayers = newPlayers.map(p => p.id === playerId ? { ...p, companions: p.companions - 1 } : p);
      }
      
      return { ships: newShips, players: newPlayers, workshopCompanions: newWorkshopCompanions, hasPlacedCompanion: true, selectingCompanion: false };
    }
    
    return state;
  }),

  removeCompanionFromWorkshop: (playerId) => set((state) => {
    const player = state.players.find(p => p.id === playerId);
    const companionIndex = state.workshopCompanions.findIndex(c => c.playerId === playerId);
    
    if (companionIndex === -1) return state;
    
    return {
      workshopCompanions: state.workshopCompanions.filter((c, i) => i !== companionIndex),
      players: player ? state.players.map(p => p.id === playerId ? { ...p, companions: p.companions + 1 } : p) : state.players,
    };
  }),

  nextPlacingPlayer: () => set((state) => ({
    placingCompanionPlayer: (state.placingCompanionPlayer + 1) % state.players.length,
  })),

  endPlacingCompanions: () => set((state) => {
    let newPlayers = [...state.players];
    
    state.ships.forEach(ship => {
      if (ship.cargo && ship.companions.length > 0) {
        const cargoCard = state.cargoCards.find(c => c.id === ship.cargo);
        if (cargoCard && cargoCard.positions) {
          ship.companions.forEach(companion => {
            const playerIndex = newPlayers.findIndex(p => p.id === companion.playerId);
            if (playerIndex !== -1 && cargoCard.positions[companion.positionIndex] !== undefined) {
              const cost = cargoCard.positions[companion.positionIndex];
              newPlayers[playerIndex] = { ...newPlayers[playerIndex], money: Math.max(0, newPlayers[playerIndex].money - cost) };
            }
          });
        }
      }
    });
    
    return {
      players: newPlayers,
      dice: [
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
      ],
      gamePhase: 'moving',
    };
  }),

  setSelectingCompanion: (value) => set({ selectingCompanion: value }),

  confirmCompanionPlacement: () => set((state) => {
    const currentPlayerId = state.players[state.placingCompanionPlayer]?.id;
    let costAmount = 0;
    let newPlayers = [...state.players];
    
    if (currentPlayerId) {
      state.ships.forEach(ship => {
        if (ship.cargo && ship.companions.length > 0) {
          const companion = ship.companions.find(c => c.playerId === currentPlayerId);
          if (companion) {
            const cargoCard = state.cargoCards.find(c => c.id === ship.cargo);
            if (cargoCard && cargoCard.positions[companion.positionIndex] !== undefined) {
              costAmount = cargoCard.positions[companion.positionIndex];
              const playerIndex = newPlayers.findIndex(p => p.id === currentPlayerId);
              if (playerIndex !== -1) {
                newPlayers[playerIndex] = { ...newPlayers[playerIndex], money: Math.max(0, newPlayers[playerIndex].money - costAmount) };
              }
            }
          }
        }
      });
      
      const workshopCompanion = state.workshopCompanions.find(c => c.playerId === currentPlayerId);
      if (workshopCompanion) {
        costAmount = 4;
        const playerIndex = newPlayers.findIndex(p => p.id === currentPlayerId);
        if (playerIndex !== -1) {
          newPlayers[playerIndex] = { ...newPlayers[playerIndex], money: Math.max(0, newPlayers[playerIndex].money - 4) };
        }
      }
    }
    
    const nextPlayerIndex = (state.placingCompanionPlayer + 1) % state.players.length;
    const allPlayersPlaced = nextPlayerIndex === 0;
    
    return {
      players: newPlayers,
      costAnimation: costAmount > 0 ? { playerId: currentPlayerId, amount: costAmount, startTime: Date.now() } : null,
      selectingCompanion: false,
      hasPlacedCompanion: false,
      placingCompanionPlayer: nextPlayerIndex,
      gamePhase: allPlayersPlaced ? 'moving' : state.gamePhase,
    };
  }),

  clearCostAnimation: () => set({ costAnimation: null }),
}));

export default useGameStore;
