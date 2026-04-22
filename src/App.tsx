/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RefreshCcw, User, Cpu, Hash, X, Circle } from 'lucide-react';

type Player = 'X' | 'O' | null;


export default function App() {
  const [history, setHistory] = useState<Player[][]>([Array(9).fill(null)]);
  const [stepNumber, setStepNumber] = useState(0);
  const [xIsNext, setXIsNext] = useState(true);
  const [isAiMode, setIsAiMode] = useState(false);
  const [scores, setScores] = useState({ X: 0, O: 0, Draw: 0 });

  const currentBoard = history[stepNumber];
  const winnerInfo = calculateWinner(currentBoard);
  const winner = winnerInfo?.winner;
  const winningLine = winnerInfo?.line;
  const isDraw = !winner && currentBoard.every((sq) => sq !== null);

  // AI Move logic
  const makeAiMove = useCallback((board: Player[]) => {
    const bestMove = getBestMove(board);
    if (bestMove !== -1) {
      handleClick(bestMove, true);
    }
  }, []);

  useEffect(() => {
    if (isAiMode && !xIsNext && !winner && !isDraw) {
      const timer = setTimeout(() => makeAiMove(currentBoard), 600);
      return () => clearTimeout(timer);
    }
  }, [isAiMode, xIsNext, winner, isDraw, currentBoard, makeAiMove]);

  const handleClick = (i: number, isAuto: boolean = false) => {
    if (winner || currentBoard[i] || (isAiMode && !xIsNext && !isAuto)) return;

    const newBoard = [...currentBoard];
    newBoard[i] = xIsNext ? 'X' : 'O';

    const newHistory = history.slice(0, stepNumber + 1);
    setHistory([...newHistory, newBoard]);
    setStepNumber(newHistory.length);
    setXIsNext(!xIsNext);
  };

  const jumpTo = (step: number) => {
    setStepNumber(step);
    setXIsNext(step % 2 === 0);
  };

  const resetGame = () => {
    setHistory([Array(9).fill(null)]);
    setStepNumber(0);
    setXIsNext(true);
  };

  useEffect(() => {
    if (winner) {
      setScores((prev) => ({ ...prev, [winner as 'X' | 'O']: prev[winner as 'X' | 'O'] + 1 }));
    } else if (isDraw) {
      setScores((prev) => ({ ...prev, Draw: prev.Draw + 1 }));
    }
  }, [winner, isDraw]);

  return (
    <div className="min-h-screen bg-[#0f172a] text-[#f8fafc] font-sans p-6 md:p-8 flex justify-center items-center">
      <div className="w-full max-w-[1200px] grid grid-cols-1 md:grid-cols-4 md:grid-rows-3 gap-4 h-full">
        
        {/* Player X Card */}
        <div className={`bg-[rgba(30,41,59,0.7)] border rounded-[24px] p-6 flex flex-col justify-between shadow-xl transition-all duration-300 ${xIsNext && !winner && !isDraw ? 'border-[#38bdf8] bg-[rgba(56,189,248,0.1)]' : 'border-white/10'}`}>
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-[#38bdf8]" />
            <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Player One</span>
          </div>
          <div className="flex items-center justify-center bg-[#38bdf8]/10 rounded-2xl py-6 my-2">
            <div className="text-7xl font-black text-[#38bdf8] drop-shadow-[0_0_15px_rgba(56,189,248,0.4)]">X</div>
          </div>
          <div className="text-sm text-slate-400">Score: {scores.X} Wins</div>
          {xIsNext && !winner && !isDraw && (
            <div className="mt-3 py-1 px-3 bg-[rgba(56,189,248,0.2)] text-[#38bdf8] text-[10px] font-bold uppercase rounded-md self-start">
              Current Turn
            </div>
          )}
        </div>

        {/* Player O Card */}
        <div className={`bg-[rgba(30,41,59,0.7)] border rounded-[24px] p-6 flex flex-col justify-between shadow-xl transition-all duration-300 ${!xIsNext && !winner && !isDraw ? 'border-[#f472b6] bg-[rgba(244,114,182,0.1)]' : 'border-white/10'}`}>
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-[#f472b6]" />
            <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">{isAiMode ? 'Chronos AI' : 'Player Two'}</span>
          </div>
          <div className="flex items-center justify-center bg-[#f472b6]/10 rounded-2xl py-6 my-2">
            <div className="text-7xl font-black text-[#f472b6] drop-shadow-[0_0_15px_rgba(244,114,182,0.4)]">O</div>
          </div>
          <div className="text-sm text-slate-400">Score: {scores.O} Wins</div>
          {!xIsNext && !winner && !isDraw && (
            <div className="mt-3 py-1 px-3 bg-[rgba(244,114,182,0.2)] text-[#f472b6] text-[10px] font-bold uppercase rounded-md self-start">
              AI Thinking...
            </div>
          )}
        </div>

        {/* Configuration Card */}
        <div className="bg-[rgba(30,41,59,0.7)] border border-white/10 rounded-[24px] p-6 flex flex-col justify-between shadow-xl">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 block mb-4">Configuration</span>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span>AI Opponent</span>
              <button 
                onClick={() => { setIsAiMode(!isAiMode); resetGame(); }}
                className={`w-10 h-5 rounded-full relative transition-colors duration-300 ${isAiMode ? 'bg-[#38bdf8]' : 'bg-[#334155]'}`}
              >
                <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all duration-300 ${isAiMode ? 'right-1' : 'left-1'}`} />
              </button>
            </div>
          </div>
          <button 
            onClick={() => setScores({ X: 0, O: 0, Draw: 0 })}
            className="mt-6 w-full py-3 bg-[#334155] hover:bg-[#475569] text-[#f8fafc] font-bold text-xs uppercase rounded-xl transition-colors"
          >
            Reset Stats
          </button>
        </div>

        {/* Main Arena (Board) */}
        <div className="md:col-span-2 md:row-span-3 bg-[rgba(15,23,42,0.8)] border-2 border-[#334155] rounded-[24px] p-8 flex flex-col items-center justify-center shadow-2xl relative">
          <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500 mb-8">Standard 3x3 Arena</div>
          
          <div className="grid grid-cols-3 gap-3">
            {currentBoard.map((square, i) => (
              <Square 
                key={i} 
                value={square} 
                onClick={() => handleClick(i)} 
                isWinningSquare={winningLine?.includes(i) ?? false}
                id={`square-${i}`}
              />
            ))}
          </div>

          <div className="mt-10 text-center">
            <h2 className="text-2xl font-bold m-0">
              {winner ? `Player ${winner} Victorious` : isDraw ? "Match Draw" : "Game in Progress"}
            </h2>
            <p className="text-[#94a3b8] text-sm mt-2">
              {winner ? "Match concluded" : isDraw ? "No winner this time" : `Player ${xIsNext ? 'X' : 'O'}, choose an empty square`}
            </p>
          </div>

          <button 
            onClick={resetGame}
            className="mt-8 px-12 py-3 bg-[#38bdf8] hover:bg-[#7dd3fc] text-[#0f172a] font-bold text-sm uppercase rounded-xl shadow-[0_0_15px_rgba(56,189,248,0.3)] transition-all transform hover:scale-105"
          >
            Restart Match
          </button>

          {/* Status Overlay (Winner/Draw) */}
          <AnimatePresence>
            {(winner || isDraw) && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute inset-4 z-20 flex flex-col items-center justify-center bg-[#0f172a]/95 backdrop-blur-md rounded-[20px] border border-white/10"
              >
                <div className="relative mb-6">
                  <Trophy size={64} className={winner === 'X' ? 'text-[#38bdf8]' : winner === 'O' ? 'text-[#f472b6]' : 'text-slate-500'} />
                  {winner && (
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="absolute inset-0 bg-white/10 blur-xl rounded-full"
                    />
                  )}
                </div>
                <h3 className="text-3xl font-bold uppercase tracking-tight">
                  {winner ? `Player ${winner} Wins` : "It's a Draw"}
                </h3>
                <button 
                  onClick={resetGame}
                  className="mt-8 px-10 py-3 bg-white text-[#0f172a] rounded-xl font-bold uppercase text-xs hover:bg-[#38bdf8] hover:text-white transition-all shadow-lg"
                >
                  Play Again
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Match Analytics */}
        <div className="md:row-span-2 bg-[rgba(30,41,59,0.7)] border border-white/10 rounded-[24px] p-6 flex flex-col shadow-xl">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 block mb-4">Match Analytics</span>
          <div className="my-4">
            <div className="text-4xl font-bold mb-1">{scores.X + scores.O + scores.Draw}</div>
            <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Total Rounds Played</div>
          </div>
          
          <div className="flex-1 flex items-end gap-2 my-6">
            <div className="flex-1 rounded-t-lg bg-[#38bdf8]/60" style={{ height: `${(scores.X / (scores.X + scores.O + scores.Draw || 1)) * 100}%`, minHeight: '10%' }} />
            <div className="flex-1 rounded-t-lg bg-[#f472b6]/60" style={{ height: `${(scores.O / (scores.X + scores.O + scores.Draw || 1)) * 100}%`, minHeight: '10%' }} />
            <div className="flex-1 rounded-t-lg bg-slate-500/40" style={{ height: `${(scores.Draw / (scores.X + scores.O + scores.Draw || 1)) * 100}%`, minHeight: '10%' }} />
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Match Draws</span>
              <span className="font-bold">{scores.Draw}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Total Moves</span>
              <span className="font-bold">{history[stepNumber].filter(s => s !== null).length}</span>
            </div>
          </div>
        </div>

        {/* Live Log / History */}
        <div className="bg-[rgba(30,41,59,0.7)] border border-white/10 rounded-[24px] p-6 flex flex-col shadow-xl overflow-hidden">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 block mb-4">Live Log</span>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-hide text-[11px]">
            {history.slice(0, stepNumber + 1).reverse().map((board, revStep) => {
              const step = stepNumber - revStep;
              if (step === 0) return null;
              const prevBoard = history[step - 1];
              const moveIndex = board.findIndex((val, i) => val !== prevBoard[i]);
              const player = board[moveIndex];
              const row = Math.floor(moveIndex / 3) + 1;
              const col = (moveIndex % 3) + 1;
              
              return (
                <div key={step} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0 opacity-80">
                  <span className="text-slate-300">Player {player} moved to ({row},{col})</span>
                  <span className="text-slate-500 font-mono">Move #{step}</span>
                </div>
              );
            })}
            {stepNumber === 0 && (
              <div className="text-slate-500 italic text-center py-4">Waiting for first move...</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

interface SquareProps {
  value: Player;
  onClick: () => void;
  isWinningSquare?: boolean;
  id: string;
  key?: React.Key;
}

function Square({ value, onClick, isWinningSquare, id }: SquareProps) {
  return (
    <button 
      id={id}
      onClick={onClick}
      className={`w-24 h-24 md:w-28 md:h-28 bg-[#1e293b] rounded-2xl flex items-center justify-center text-4xl md:text-5xl transition-all duration-300 relative group
        hover:bg-[#334155]
        ${isWinningSquare ? 'ring-2 ring-[#38bdf8] bg-[#334155] shadow-[0_0_20px_rgba(56,189,248,0.2)]' : 'border border-white/5'}
      `}
    >
      <AnimatePresence mode="wait">
        {value === 'X' && (
          <motion.div
            key="x"
            initial={{ scale: 0, rotate: -45, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            className="text-[#38bdf8] font-extrabold"
          >
            <X size={56} strokeWidth={4} />
          </motion.div>
        )}
        {value === 'O' && (
          <motion.div
            key="o"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-[#f472b6] font-extrabold"
          >
            <Circle size={48} strokeWidth={4} />
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );
}

function calculateWinner(squares: Player[]) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: lines[i] };
    }
  }
  return null;
}

// Simple Minimax AI
function getBestMove(board: Player[]): number {
  const availableMoves = board.map((sq, i) => sq === null ? i : null).filter(val => val !== null) as number[];
  
  if (availableMoves.length === 0) return -1;

  // Let's implement a quick minimax or just a "smart" choice
  // For a "simple" requirement, we'll try to win, then block, then pick center/corners
  
  // 1. Try to win
  for (const move of availableMoves) {
    const tempBoard = [...board];
    tempBoard[move] = 'O';
    if (calculateWinner(tempBoard)) return move;
  }

  // 2. Block X from winning
  for (const move of availableMoves) {
    const tempBoard = [...board];
    tempBoard[move] = 'X';
    if (calculateWinner(tempBoard)) return move;
  }

  // 3. Take center
  if (availableMoves.includes(4)) return 4;

  // 4. Take corners
  const corners = [0, 2, 6, 8].filter(c => availableMoves.includes(c));
  if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)];

  // 5. Random move
  return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}
