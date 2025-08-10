// Rock Paper Scissors — script.js
// Keeps score, handles UI updates, keyboard shortcuts (R, P, S), sound toggle.

(() => {
  const moves = ['rock','paper','scissors'];
  const winMap = {
    rock: 'scissors',
    paper: 'rock',
    scissors: 'paper'
  };

  // DOM elements
  const playerScoreEl = document.getElementById('player-score');
  const computerScoreEl = document.getElementById('computer-score');
  const playerMoveEl = document.getElementById('player-move');
  const computerMoveEl = document.getElementById('computer-move');
  const outcomeEl = document.getElementById('outcome');
  const choiceButtons = Array.from(document.querySelectorAll('.choice'));
  const resetBtn = document.getElementById('reset');
  const soundToggle = document.getElementById('sound-toggle');

  // state
  let playerScore = 0;
  let computerScore = 0;
  const targetWins = 5;
  let disabled = false;

  // simple sounds (WebAudio)
  let audioCtx = null;
  function beep(freq, duration=0.06, type='sine'){
    if (!soundToggle.checked) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.value = 0.04;
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start();
      g.gain.linearRampToValueAtTime(0.04, audioCtx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      o.stop(audioCtx.currentTime + duration + 0.02);
    } catch(e){ /* ignore */ }
  }

  // helpers
  function computerPick(){
    const idx = Math.floor(Math.random() * moves.length);
    return moves[idx];
  }

  function updateScores(){
    playerScoreEl.textContent = playerScore;
    computerScoreEl.textContent = computerScore;
  }

  function displayRound(player, computer, result){
    playerMoveEl.textContent = emojiFor(player) + ' ' + capitalize(player);
    computerMoveEl.textContent = emojiFor(computer) + ' ' + capitalize(computer);

    outcomeEl.className = 'outcome';
    if (result === 'win'){
      outcomeEl.textContent = 'You win this round!';
      outcomeEl.classList.add('win');
      beep(880, 0.08, 'sine');
    } else if (result === 'lose'){
      outcomeEl.textContent = 'Computer wins this round.';
      outcomeEl.classList.add('lose');
      beep(220, 0.08, 'sawtooth');
    } else {
      outcomeEl.textContent = "It's a draw.";
      outcomeEl.classList.add('draw');
      beep(440, 0.06, 'triangle');
    }
  }

  function emojiFor(move){
    if (move === 'rock') return '✊';
    if (move === 'paper') return '✋';
    if (move === 'scissors') return '✌️';
    return '—';
  }

  function capitalize(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

  function checkMatchOver(){
    if (playerScore >= targetWins || computerScore >= targetWins){
      disabled = true;
      const winner = playerScore > computerScore ? 'You won the match! 🎉' : 'Computer won the match.';
      outcomeEl.textContent = winner + ` (Final: ${playerScore} — ${computerScore})`;
      outcomeEl.className = 'outcome';
      outcomeEl.classList.add(playerScore > computerScore ? 'win' : 'lose');
      // small celebration tones
      if (playerScore > computerScore) {
        beep(880, 0.06); setTimeout(()=>beep(1100,0.04),80); setTimeout(()=>beep(1320,0.04),160);
      } else {
        beep(200,0.08); setTimeout(()=>beep(160,0.06),80);
      }
    }
  }

  function playRound(playerMove){
    if (disabled) return;
    const computerMove = computerPick();
    let result;
    if (playerMove === computerMove) {
      result = 'draw';
    } else if (winMap[playerMove] === computerMove) {
      result = 'win';
      playerScore += 1;
    } else {
      result = 'lose';
      computerScore += 1;
    }
    updateScores();
    displayRound(playerMove, computerMove, result);
    shakeButtons(playerMove, computerMove, result);
    checkMatchOver();
  }

  // small visual feedback
  function shakeButtons(playerMove, computerMove, result){
    choiceButtons.forEach(btn => btn.classList.remove('active', 'loser', 'winner'));
    const pBtn = choiceButtons.find(b => b.dataset.move === playerMove);
    const cBtn = choiceButtons.find(b => b.dataset.move === computerMove);
    if (pBtn) pBtn.classList.add(result === 'win' ? 'winner' : (result==='lose' ? 'loser' : 'active'));
    if (cBtn) cBtn.classList.add(result === 'lose' ? 'winner' : (result==='win' ? 'loser' : 'active'));
    // remove classes after short time
    setTimeout(()=>choiceButtons.forEach(b => b.classList.remove('active','loser','winner')), 700);
  }

  // Attach events
  choiceButtons.forEach(btn=>{
    btn.addEventListener('click', () => {
      const move = btn.dataset.move;
      playRound(move);
    });
  });

  resetBtn.addEventListener('click', () => {
    playerScore = 0; computerScore = 0; disabled = false;
    playerMoveEl.textContent = '—'; computerMoveEl.textContent = '—';
    outcomeEl.textContent = 'Make your move';
    outcomeEl.className = 'outcome';
    updateScores();
    beep(600, 0.04);
  });

  // keyboard shortcuts: r p s
  window.addEventListener('keydown', (e) => {
    if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') return;
    const k = e.key.toLowerCase();
    if (k === 'r') { playRound('rock'); }
    if (k === 'p') { playRound('paper'); }
    if (k === 's') { playRound('scissors'); }
  });

  // init
  updateScores();

})();
