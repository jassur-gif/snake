const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const scoreEl = document.querySelector('#score');
const startCard = document.querySelector('#start-card');
const gameOver = document.querySelector('#game-over');
const finalScore = document.querySelector('#final-score');
const startButton = document.querySelector('#start-button');
const restartButton = document.querySelector('#restart-button');

const cells = 20;
const size = canvas.width / cells;
let snake, food, direction, nextDirection, score, timer, running, touchStart;

function resetGame() {
  snake = [{x: 7, y: 10}, {x: 6, y: 10}, {x: 5, y: 10}];
  direction = {x: 1, y: 0};
  nextDirection = direction;
  score = 0;
  running = true;
  scoreEl.textContent = '000';
  food = newFood();
  draw();
  clearInterval(timer);
  timer = setInterval(step, 110);
}

function newFood() {
  let piece;
  do { piece = {x: Math.floor(Math.random() * cells), y: Math.floor(Math.random() * cells)}; }
  while (snake?.some(part => part.x === piece.x && part.y === piece.y));
  return piece;
}

function setDirection(name) {
  const choices = {up:{x:0,y:-1}, down:{x:0,y:1}, left:{x:-1,y:0}, right:{x:1,y:0}};
  const candidate = choices[name];
  if (!candidate) return;
  if (!running && gameOver.hidden) {
    startCard.hidden = true;
    resetGame();
    direction = candidate;
    nextDirection = candidate;
    return;
  }
  if (candidate.x === -direction.x && candidate.y === -direction.y) return;
  nextDirection = candidate;
}

function step() {
  direction = nextDirection;
  const head = {x: snake[0].x + direction.x, y: snake[0].y + direction.y};
  const hitWall = head.x < 0 || head.x >= cells || head.y < 0 || head.y >= cells;
  const hitSnake = snake.some(part => part.x === head.x && part.y === head.y);
  if (hitWall || hitSnake) return endGame();
  snake.unshift(head);
  if (head.x === food.x && head.y === food.y) {
    score++;
    scoreEl.textContent = String(score).padStart(3, '0');
    food = newFood();
  } else snake.pop();
  draw();
}

function endGame() {
  running = false;
  clearInterval(timer);
  finalScore.textContent = score;
  gameOver.hidden = false;
}

function block(x, y, color, inset = 3) {
  ctx.fillStyle = color;
  ctx.fillRect(x * size + inset, y * size + inset, size - inset * 2, size - inset * 2);
}

function drawFood() {
  const x = food.x * size, y = food.y * size;
  ctx.fillStyle = '#ef654e';
  ctx.fillRect(x + 8, y + 13, 14, 14);
  ctx.fillRect(x + 20, y + 13, 14, 14);
  ctx.fillRect(x + 11, y + 25, 20, 10);
  ctx.fillStyle = '#267142';
  ctx.fillRect(x + 20, y + 5, 4, 9);
  ctx.fillRect(x + 24, y + 5, 9, 4);
}

function drawFace(head) {
  const x = head.x * size, y = head.y * size;
  ctx.fillStyle = '#f8f4e9';
  const eyeA = direction.x === 0 ? x + 10 : x + (direction.x > 0 ? 25 : 9);
  const eyeB = direction.x === 0 ? x + 26 : x + (direction.x > 0 ? 25 : 9);
  const eyeY = direction.x === 0 ? y + (direction.y > 0 ? 25 : 10) : y + 11;
  const eyeY2 = direction.x === 0 ? y + (direction.y > 0 ? 25 : 10) : y + 26;
  ctx.fillRect(eyeA, eyeY, 5, 5); ctx.fillRect(eyeB, eyeY2, 5, 5);
  ctx.fillStyle = '#14221a';
  ctx.fillRect(eyeA + 2, eyeY + 2, 3, 3); ctx.fillRect(eyeB + 2, eyeY2 + 2, 3, 3);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawFood();
  snake.slice().reverse().forEach((part, i) => block(part.x, part.y, i === snake.length - 1 ? '#8fb637' : '#5b9f52'));
  block(snake[0].x, snake[0].y, '#3f8148', 2);
  drawFace(snake[0]);
}

startButton.addEventListener('click', () => { startCard.hidden = true; gameOver.hidden = true; resetGame(); });
restartButton.addEventListener('click', () => { gameOver.hidden = true; resetGame(); });
document.querySelectorAll('[data-direction]').forEach(button => button.addEventListener('click', () => setDirection(button.dataset.direction)));
window.addEventListener('keydown', event => {
  const keys = {ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right', w:'up', s:'down', a:'left', d:'right'};
  if (keys[event.key]) { event.preventDefault(); setDirection(keys[event.key]); }
});
canvas.addEventListener('touchstart', event => { touchStart = event.changedTouches[0]; }, {passive:true});
canvas.addEventListener('touchend', event => {
  if (!touchStart) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - touchStart.clientX, dy = end.clientY - touchStart.clientY;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
  setDirection(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  touchStart = null;
}, {passive:true});

resetGame();
running = false;
clearInterval(timer);
