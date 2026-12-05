const avatars = {
  chat: { icon: '🐱', prey: '🐭', name: 'souris', exit: 'M' },
  lapin: { icon: '🐰', prey: '🌿', name: 'herbe', exit: 'H' },
  oiseau: { icon: '🐦', prey: '🪱', name: 'ver', exit: 'V' }
};

// Chaque niveau possède plusieurs routes. 3 marque l'arrivée du joueur.
// M, H et V sont les trois issues, une seule issue est correcte selon l'avatar.
const layouts = [
  [
    '111111111',
    '1M0000H01',
    '101110101',
    '101000101',
    '101011101',
    '100010001',
    '111010111',
    '1030000V1',
    '111111111'
  ],
  [
    '111111111111',
    '1M00001000H1',
    '101110101111',
    '101000100001',
    '101011111101',
    '100010000101',
    '111010111101',
    '100010000001',
    '101111011101',
    '1030000000V1',
    '111111111111'
  ],
  [
    '1'.repeat(19),
    '1M' + '0'.repeat(15) + 'H1',
    '1' + '1'.repeat(16) + '01',
    '1' + '0'.repeat(17) + '1',
    '10' + '1'.repeat(17),
    '1' + '0'.repeat(17) + '1',
    '1' + '1'.repeat(16) + '01',
    '1' + '0'.repeat(16) + 'V1',
    '10' + '1'.repeat(17),
    '1' + '0'.repeat(17) + '1',
    '1' + '1'.repeat(16) + '01',
    '1' + '0'.repeat(17) + '1',
    '10' + '1'.repeat(17),
    '1' + '0'.repeat(17) + '1',
    '1' + '1'.repeat(16) + '01',
    '13' + '0'.repeat(16) + '1',
    '1'.repeat(19)
  ]
];

let selectedAvatar = null;
let currentLevel = 1;
let unlocked = Number(localStorage.getItem('labyrinthe-unlocked') || 1);
let player = { row: 1, col: 1 };

const screens = [...document.querySelectorAll('.screen')];
const board = document.getElementById('board');

function showScreen(id) {
  screens.forEach(screen => screen.classList.toggle('active', screen.id === id));
}

function updateLevels() {
  document.querySelectorAll('.level-card').forEach(card => {
    const level = Number(card.dataset.level);
    card.classList.toggle('locked', level > unlocked);
    card.querySelector('span').textContent = level <= unlocked
      ? ['Débutant', 'Moyen', 'Expert'][level - 1]
      : '🔒 ' + ['Débutant', 'Moyen', 'Expert'][level - 1];
  });
}

document.querySelectorAll('.avatar-card').forEach(card => {
  card.addEventListener('click', () => {
    selectedAvatar = card.dataset.avatar;
    showScreen('level-screen');
  });
});

document.querySelectorAll('.level-card').forEach(card => {
  card.addEventListener('click', () => {
    const level = Number(card.dataset.level);
    if (level > unlocked) return;
    currentLevel = level;
    startLevel();
  });
});

document.getElementById('back-avatar').addEventListener('click', () => showScreen('avatar-screen'));
document.getElementById('back-level').addEventListener('click', () => showScreen('level-screen'));

function startLevel() {
  showScreen('game-screen');
  const avatar = avatars[selectedAvatar];
  document.getElementById('level-title').textContent = `Niveau ${currentLevel}`;
  document.getElementById('objective').textContent = `Trouve ${avatar.name} ${avatar.prey}`;
  document.getElementById('avatar-display').textContent = avatar.icon;
  player = findPlayer(layouts[currentLevel - 1]);
  render();
}

function findPlayer(layout) {
  for (let r = 0; r < layout.length; r++) {
    const c = layout[r].indexOf('3');
    if (c !== -1) return { row: r, col: c };
  }
  return { row: 1, col: 1 };
}

function exitFor(tile) {
  if (tile === 'M') return { icon: '🐭', name: 'souris' };
  if (tile === 'H') return { icon: '🌿', name: 'herbe' };
  if (tile === 'V') return { icon: '🪱', name: 'ver' };
  return null;
}

function render() {
  const layout = layouts[currentLevel - 1];
  board.style.gridTemplateColumns = `repeat(${layout[0].length}, 1fr)`;
  board.innerHTML = '';
  layout.forEach((row, r) => {
    [...row].forEach((tile, c) => {
      const cell = document.createElement('div');
      cell.className = 'cell';
      if (tile === '1') {
        cell.classList.add('wall');
      } else {
        const exit = exitFor(tile);
        if (exit) {
          cell.classList.add('exit');
          cell.textContent = exit.icon;
          cell.title = exit.name;
        }
      }
      if (r === player.row && c === player.col) {
        cell.classList.add('player');
        cell.textContent = avatars[selectedAvatar].icon;
      }
      board.appendChild(cell);
    });
  });
}

function move(direction) {
  if (!document.getElementById('game-screen').classList.contains('active')) return;
  const delta = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }[direction];
  if (!delta) return;

  const nr = player.row + delta[0];
  const nc = player.col + delta[1];
  const layout = layouts[currentLevel - 1];
  const tile = layout[nr]?.[nc];
  if (!tile || tile === '1') return;

  player = { row: nr, col: nc };
  render();

  const exit = exitFor(tile);
  if (exit) finish(tile === avatars[selectedAvatar].exit);
}

function finish(success) {
  const modal = document.getElementById('modal');
  const avatar = avatars[selectedAvatar];
  modal.hidden = false;
  if (success) {
    document.getElementById('modal-icon').textContent = '🏆';
    document.getElementById('modal-title').textContent = 'Bravo !';
    document.getElementById('modal-text').textContent = `Tu as trouvé ${avatar.name} ${avatar.prey}`;
    if (currentLevel < 3) {
      unlocked = Math.max(unlocked, currentLevel + 1);
      localStorage.setItem('labyrinthe-unlocked', unlocked);
      updateLevels();
      document.getElementById('modal-action').textContent = 'Niveau suivant';
      document.getElementById('modal-action').onclick = () => {
        modal.hidden = true;
        currentLevel++;
        startLevel();
      };
    } else {
      document.getElementById('modal-action').textContent = 'Menu';
      document.getElementById('modal-action').onclick = () => {
        modal.hidden = true;
        showScreen('level-screen');
      };
    }
  } else {
    document.getElementById('modal-icon').textContent = '🔄';
    document.getElementById('modal-title').textContent = 'Ce n’était pas la bonne issue';
    document.getElementById('modal-text').textContent = `Cherche ${avatar.name} ${avatar.prey}`;
    document.getElementById('modal-action').textContent = 'Recommencer';
    document.getElementById('modal-action').onclick = () => {
      modal.hidden = true;
      startLevel();
    };
  }
}

document.querySelectorAll('[data-move]').forEach(button => {
  button.addEventListener('click', () => move(button.dataset.move));
});

document.addEventListener('keydown', event => {
  const moves = {
    ArrowUp: 'up', z: 'up', Z: 'up',
    ArrowDown: 'down', s: 'down', S: 'down',
    ArrowLeft: 'left', q: 'left', Q: 'left',
    ArrowRight: 'right', d: 'right', D: 'right'
  };
  if (moves[event.key]) {
    event.preventDefault();
    move(moves[event.key]);
  }
});

updateLevels();
