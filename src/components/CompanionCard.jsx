const CompanionCard = ({ player, count, onDragStart, isDragging }) => {
  if (!player || count <= 0) return null;

  const handleDragStart = (e) => {
    e.dataTransfer.setData('companion', JSON.stringify({ playerId: player.id }));
    e.dataTransfer.effectAllowed = 'move';
    if (onDragStart) {
      onDragStart(player.id);
    }
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      style={{
        width: '60px',
        height: '80px',
        background: `linear-gradient(135deg, ${player.color} 0%, ${player.color}dd 100%)`,
        borderRadius: '8px',
        border: `3px solid ${player.color}`,
        boxShadow: isDragging 
          ? `0 8px 20px ${player.color}88`
          : `0 4px 10px rgba(0,0,0,0.3)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'grab',
        transition: 'all 0.2s ease',
        opacity: isDragging ? 0.6 : 1,
        transform: isDragging ? 'scale(1.05)' : 'scale(1)',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={(e) => {
        if (!isDragging) {
          e.currentTarget.style.transform = 'scale(1.05)';
          e.currentTarget.style.boxShadow = `0 6px 15px ${player.color}66`;
        }
      }}
      onMouseLeave={(e) => {
        if (!isDragging) {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = `0 4px 10px rgba(0,0,0,0.3)`;
        }
      }}
    >
      <div style={{
        position: 'absolute',
        top: '4px',
        left: '4px',
        right: '4px',
        bottom: '4px',
        border: '1px solid rgba(255,255,255,0.3)',
        borderRadius: '5px',
        pointerEvents: 'none',
      }} />
      
      <div style={{
        fontSize: '28px',
        filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.4))',
        marginBottom: '4px',
      }}>
        🏴‍☠️
      </div>
      
      <div style={{
        background: 'rgba(0,0,0,0.4)',
        borderRadius: '10px',
        padding: '2px 10px',
        color: '#fff',
        fontSize: '14px',
        fontWeight: 'bold',
        textShadow: '0 1px 2px rgba(0,0,0,0.5)',
      }}>
        ×{count}
      </div>
    </div>
  );
};

export default CompanionCard;
