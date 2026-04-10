// Q版头像组件 - 海盗主题
const AvatarIcon = ({ avatar, color, size = 40 }) => {
  // 不同角色的头像配置
  const avatars = {
    captain: {
      // 船长 - 有帽子
      face: '🧔',
      hat: '🎩',
      accessory: '⚓',
    },
    sailor: {
      // 水手 - 头巾
      face: '👨',
      hat: '🧣',
      accessory: '🗡️',
    },
    navigator: {
      // 领航员 - 望远镜
      face: '👩',
      hat: '👒',
      accessory: '🔭',
    },
    merchant: {
      // 商人 - 金币
      face: '🧑',
      hat: '🎭',
      accessory: '💰',
    },
  };

  const avatarData = avatars[avatar] || avatars.captain;

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`,
        border: `3px solid ${color}`,
        boxShadow: `0 2px 8px ${color}66`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'visible',
      }}
    >
      {/* Q版脸 */}
      <div style={{
        fontSize: size * 0.5,
        filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))',
      }}>
        {avatarData.face}
      </div>
      
      {/* 装饰物 - 角落小图标 */}
      <div style={{
        position: 'absolute',
        bottom: -2,
        right: -2,
        fontSize: size * 0.35,
        filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.4))',
      }}>
        {avatarData.accessory}
      </div>
    </div>
  );
};

export default AvatarIcon;
