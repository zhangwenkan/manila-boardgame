import GameBoard3D from './components/GameBoard3D';
import GameUI from './components/GameUI';
import './App.css';

function App() {
  return (
    <div style={{ width: '100%', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <GameBoard3D />
      <GameUI />
    </div>
  );
}

export default App;
