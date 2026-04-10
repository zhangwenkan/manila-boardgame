import './CargoCard.css';
import { useState } from 'react';

// 自定义翡翠SVG图标
const JadeIcon = () => (
  <svg 
    width="32" 
    height="32" 
    viewBox="0 0 60 60" 
    style={{ 
      filter: 'drop-shadow(2px 3px 4px rgba(0,0,0,0.5))',
      transform: 'rotate(-10deg)'
    }}
  >
    {/* 底层阴影 */}
    <path 
      d="M30 8 C42 8 50 16 52 28 C54 40 48 50 38 54 C28 58 16 54 10 46 C4 38 4 26 10 18 C16 10 22 8 30 8 Z"
      fill="#0d3d22"
    />
    {/* 深绿底层 */}
    <path 
      d="M30 6 C41 6 49 14 51 26 C53 38 47 48 37 52 C27 56 15 52 9 44 C3 36 3 24 9 16 C15 8 22 6 30 6 Z"
      fill="#1a5c3a"
    />
    {/* 中绿层 */}
    <path 
      d="M30 9 C39 9 46 16 48 26 C50 36 45 44 37 48 C28 52 18 49 12 42 C6 35 6 25 11 18 C16 11 23 9 30 9 Z"
      fill="#2E8B57"
    />
    {/* 浅绿层 */}
    <path 
      d="M29 13 C37 13 43 19 45 27 C47 35 43 42 36 46 C28 50 20 47 14 41 C8 35 9 26 14 20 C19 14 24 13 29 13 Z"
      fill="#3CB371"
    />
    {/* 核心亮绿 */}
    <ellipse cx="28" cy="26" rx="9" ry="8" fill="#50C878" opacity="0.8" />
    {/* 最亮核心 */}
    <ellipse cx="27" cy="25" rx="5" ry="4" fill="#7CFC00" opacity="0.5" />
    {/* 纹理裂纹 */}
    <path d="M20 18 Q25 24 22 32 Q26 38 24 44" stroke="#1a5c3a" strokeWidth="1.2" fill="none" opacity="0.5" />
    <path d="M32 14 Q36 22 34 30 Q38 36 35 42" stroke="#1a5c3a" strokeWidth="0.8" fill="none" opacity="0.4" />
    <path d="M16 28 Q22 30 28 28 Q34 32 40 30" stroke="#1a5c3a" strokeWidth="0.6" fill="none" opacity="0.3" />
    {/* 高光点 */}
    <ellipse cx="22" cy="20" rx="4" ry="2.5" fill="white" opacity="0.7" />
    <ellipse cx="20" cy="18" rx="2" ry="1.5" fill="white" opacity="0.9" />
    {/* 边缘深色线 */}
    <path 
      d="M30 6 C41 6 49 14 51 26 C53 38 47 48 37 52 C27 56 15 52 9 44 C3 36 3 24 9 16 C15 8 22 6 30 6 Z"
      fill="none"
      stroke="#0d3d22"
      strokeWidth="0.5"
      opacity="0.6"
    />
  </svg>
);

const CargoCard = ({ cargo, draggable = true, onDragStart, onDragEnd, isDragging }) => {
  const { id, name, totalValue, positions, color, icon } = cargo;
  const [isHovered, setIsHovered] = useState(false);

  // 判断是否使用自定义图标
  const renderIcon = () => {
    if (icon === 'jade') {
      return <JadeIcon />;
    }
    return <div className="cargo-icon">{icon}</div>;
  };

  const handleDragStart = (e) => {
    e.dataTransfer.setData('cargoCard', JSON.stringify(cargo));
    e.dataTransfer.effectAllowed = 'move';
    if (onDragStart) onDragStart(cargo);
  };

  const handleDragEnd = () => {
    if (onDragEnd) onDragEnd();
  };

  return (
    <div 
      className={`cargo-card ${isDragging ? 'dragging' : ''} ${isHovered ? 'hovered' : ''}`}
      style={{ '--card-color': color }}
      draggable={draggable}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 顶部总分徽章 */}
      <div className="cargo-card-header">
        <div className="total-value-badge">
          <span className="total-value">{totalValue}</span>
        </div>
      </div>

      {/* 中间位置分数 */}
      <div className="cargo-card-positions">
        {positions.map((pos, index) => (
          <div key={index} className="position-circle">
            <span className="position-value">{pos}</span>
          </div>
        ))}
      </div>

      {/* 底部货物图标和名称 */}
      <div className="cargo-card-footer">
        {renderIcon()}
        <div className="cargo-name">{name}</div>
      </div>
    </div>
  );
};

export default CargoCard;
