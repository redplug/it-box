import { pancakeSort } from './batch4/pancake-sort';
import { cubeNet } from './batch4/cube-net';
import { sumPyramid } from './batch4/sum-pyramid';
import { marbleWeigh } from './batch4/marble-weigh';
import { robotProgram } from './batch4/robot-program';
import { picrossBlocks } from './batch4/picross-blocks';
import { queenTowers } from './batch4/queen-towers';
import { sprinklerCover } from './batch4/sprinkler-cover';
import { piecePack } from './batch4/piece-pack';
import { keyDoors } from './batch4/key-doors';

export const creators4 = {
  'pancake-sort': pancakeSort,
  'cube-net': cubeNet,
  'sum-pyramid': sumPyramid,
  'marble-weigh': marbleWeigh,
  'robot-program': robotProgram,
  'picross-blocks': picrossBlocks,
  'queen-towers': queenTowers,
  'sprinkler-cover': sprinklerCover,
  'piece-pack': piecePack,
  'key-doors': keyDoors,
};

export const spatialSolutions4: Record<keyof typeof creators4, string[]> = {
  'pancake-sort': ['뒤집기5', '뒤집기4', '뒤집기6', '뒤집기3', '뒤집기4', '뒤집기5'],
  'cube-net': ['■', '▲', '◆', '▲', '◆'],
  'sum-pyramid': ['＋','＋','＋','▶','＋','＋','＋','＋','＋','▶','＋','＋','＋','＋','＋','＋','＋','▶','＋','＋','＋','＋','＋','＋','＋','＋','＋','＋','＋','＋','▶','＋','＋','＋','＋','＋','＋','＋','＋','＋','＋','＋','＋','＋','＋','＋','＋'],
  'marble-weigh': ['M1','M2','M3','M4','M4','M5','M5','M6','M6','달기','M1','M2','M2','달기','지목','M1'],
  'robot-program': ['우회전', '전진', '전진', '전진', '전진', '우회전', '전진', '전진', '전진', '실행'],
  'picross-blocks': ['세우기','▶','세우기','▶','세우기','▶','세우기','▶','세우기','▼','세우기','◀','◀','세우기','◀','◀','세우기','▼','세우기','▶','세우기','▶','세우기','▶','▶','▼','세우기','◀','세우기','◀','세우기','◀','◀','▼','세우기','▶','▶','▶','세우기'],
  'queen-towers': ['▶','놓기','▶','▶','▼','놓기','▶','▶','▼','놓기','◀','◀','◀','◀','◀','▼','놓기','▶','▶','▼','놓기','▶','▶','▼','놓기'],
  'sprinkler-cover': ['▼','설치','▶','▶','▼','▼','▼','설치','▶','▶','▼','설치'],
  'piece-pack': ['▶','놓기','조각','▼','▼','놓기','조각','▶','▶','▼','▼','회전','놓기','조각','회전','회전','회전','놓기','조각','▶','▶','▼','놓기'],
  'key-doors': ['↓','↓','↓','↓','↓','→','→','↑','↑','→','↓','↓','→','→'],
};
