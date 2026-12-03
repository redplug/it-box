import { computed, ref } from 'vue';
import { readStored, writeStored } from './storage';

export const gameLocales = { ko: '한국어', en: 'English', ja: '日本語', zh: '简体中文' } as const;
export type GameLocale = keyof typeof gameLocales;

export function isGameLocale(value: string | null): value is GameLocale {
  return value !== null && Object.prototype.hasOwnProperty.call(gameLocales, value);
}

const stored = readStored('game-site:locale');
export const locale = ref<GameLocale>(isGameLocale(stored) ? stored : 'ko');

const copy = {
  ko: {
    notice: '오픈소스 고지 및 개인정보처리방침', tools: 'it-box 도구', theme: '다크/라이트 모드 전환', guides: '사용 가이드', about: '정보',
    siteTitle: 'it-box 게임', languageLabel: '언어 선택', subtitle: '간단한 웹게임', games: '게임', allGames: '모든 게임', favorites: '즐겨찾기', search: '게임 검색', language: '한국어',
    home: '홈', menu: '메뉴 열기/닫기', description: '설치 없이 즐기는 간단한 무료 웹게임 모음입니다.',
    accessibility: { directionControls: '방향 조작', up: '위로 이동', left: '왼쪽으로 이동', down: '아래로 이동', right: '오른쪽으로 이동', flap: '새 날리기', connectFourBoard: '커넥트 포 게임판', hiddenWord: '숨겨진 단어', sudokuBoard: '스도쿠 게임판', sudokuDigits: '숫자 선택', sudokuCell: (row: number, column: number) => `${row + 1}행 ${column + 1}열` },
    dimensions: { '2d': '2D 게임', '3d': '3D 게임' },
    titles: {'math-challenge': '수학 챌린지', "lights-out": "불 끄기", "sliding-puzzle": "슬라이딩 퍼즐", "maze-escape": "미로 탈출", "sequence-memory": "순서 기억", "code-breaker": "색상 암호", 'orbit-runner': '오비트 러너',  'number-guessing': '숫자 맞히기', 'number-baseball': '숫자 야구', reaction: '반응속도 테스트', 'tic-tac-toe': '틱택토', snake: '뱀 게임', '2048': '2048 숫자 퍼즐', minesweeper: '지뢰찾기', 'memory-match': '카드 짝맞추기', 'connect-four': '커넥트 포', breakout: '벽돌깨기', hangman: '행맨', sokoban: '창고 밀기', sudoku: '스도쿠', flappy: '플래피 점프', typing: '타이핑 스프린트', 'prism-freight': '프리즘 배송' },
    descriptions: {'math-challenge': '30가지 유형의 수학 문제에 도전하세요.', "lights-out": "칸을 눌러 자신과 상하좌우의 불을 바꾸고 모두 끄세요.", "sliding-puzzle": "빈칸 옆 타일을 눌러 1부터 8까지 정렬하세요.", "maze-escape": "인접한 길을 눌러 깃발까지 이동하세요.", "sequence-memory": "반짝이는 숫자를 기억하고 같은 순서로 누르세요.", "code-breaker": "세 색을 눌러 암호를 맞히세요. ◎는 위치까지 일치, ◇는 색만 일치합니다.", 'orbit-runner': '우주 항로에서 차선을 바꿔 장애물을 피하고 멀리 달리세요.',  'number-guessing': '열 번 안에 1부터 100 사이의 숫자를 맞혀 보세요.', 'number-baseball': '스트라이크와 볼 힌트로 숨겨진 세 자리 숫자를 맞혀 보세요.', reaction: '신호가 나타난 순간 최대한 빠르게 반응해 보세요.', 'tic-tac-toe': '한 기기에서 두 명이 번갈아 즐기는 3×3 게임입니다.', snake: '먹이를 먹고 몸을 키워 최고 점수에 도전하세요.', '2048': '같은 숫자를 합쳐 2048 타일을 만들어 보세요.', minesweeper: '안전한 칸을 열고 지뢰를 찾아 보드를 클리어하세요.', 'memory-match': '카드를 뒤집어 모든 짝을 찾아보세요.', 'connect-four': '상대보다 먼저 같은 색 말 네 개를 이어 보세요.', breakout: '패들을 움직여 모든 벽돌을 깨 보세요.', hangman: '숨겨진 단어를 한 글자씩 맞혀 보세요.', sokoban: '모든 상자를 목표 지점으로 밀어 넣으세요.', sudoku: '논리적으로 숫자를 배치해 9×9 퍼즐을 완성하세요.', flappy: '새를 날려 파이프 사이를 통과하며 점수를 올리세요.', typing: '문장을 빠르고 정확하게 입력해 기록을 세우세요.', 'prism-freight': '정거장 사이로 빛을 옮겨 각 정거장의 목표 수량을 맞추세요.' },
  },
  en: {
    notice: 'Open-source notices and privacy policy', tools: 'it-box tools', theme: 'Toggle light or dark theme', guides: 'Guides', about: 'About',
    siteTitle: 'it-box games', languageLabel: 'Select language', subtitle: 'Simple web games', games: 'Games', allGames: 'All games', favorites: 'Favorites', search: 'Search games', language: 'English',
    home: 'Home', menu: 'Toggle menu', description: 'A collection of simple browser games with no installation required.',
    accessibility: { directionControls: 'Direction controls', up: 'Move up', left: 'Move left', down: 'Move down', right: 'Move right', flap: 'Flap', connectFourBoard: 'Connect Four board', hiddenWord: 'Hidden word', sudokuBoard: 'Sudoku board', sudokuDigits: 'Choose a digit', sudokuCell: (row: number, column: number) => `Row ${row + 1}, column ${column + 1}` },
    dimensions: { '2d': '2D games', '3d': '3D games' },
    titles: {'math-challenge': 'Math Challenge', "lights-out": "Lights Out", "sliding-puzzle": "Sliding Puzzle", "maze-escape": "Maze Escape", "sequence-memory": "Sequence Memory", "code-breaker": "Color Code", 'orbit-runner': 'Orbit Runner',  'number-guessing': 'Number Guessing', 'number-baseball': 'Number Baseball', reaction: 'Reaction Test', 'tic-tac-toe': 'Tic-Tac-Toe', snake: 'Snake', '2048': '2048 Puzzle', minesweeper: 'Minesweeper', 'memory-match': 'Memory Match', 'connect-four': 'Connect Four', breakout: 'Breakout', hangman: 'Hangman', sokoban: 'Sokoban', sudoku: 'Sudoku', flappy: 'Flappy Jump', typing: 'Type Sprint', 'prism-freight': 'Prism Freight' },
    descriptions: {'math-challenge': 'Solve ten questions across thirty math topics.', "lights-out": "Switch a light and its neighbors to turn all lights off.", "sliding-puzzle": "Slide tiles beside the gap to arrange numbers 1 through 8.", "maze-escape": "Tap a neighboring path to reach the flag.", "sequence-memory": "Watch the flashing numbers and repeat their sequence.", "code-breaker": "Pick three colors. ◎ counts exact matches and ◇ counts other matching colors.", 'orbit-runner': 'Switch lanes, dodge obstacles, and see how far you can fly.',  'number-guessing': 'Guess a number between 1 and 100 in ten attempts.', 'number-baseball': 'Guess the hidden three-digit number with strike and ball hints.', reaction: 'React as quickly as possible when the signal appears.', 'tic-tac-toe': 'A local two-player 3×3 game.', snake: 'Eat the food, grow longer, and beat your best score.', '2048': 'Combine matching numbers and reach the 2048 tile.', minesweeper: 'Reveal safe cells and clear the minefield.', 'memory-match': 'Flip cards and find every matching pair.', 'connect-four': 'Drop four discs in a row before your opponent.', breakout: 'Move the paddle and clear every brick.', hangman: 'Guess the hidden word one letter at a time.', sokoban: 'Push every box onto a target.', sudoku: 'Fill every row, column, and box with digits 1–9.', flappy: 'Fly through the gaps and beat your high score.', typing: 'Type the phrase quickly and accurately.', 'prism-freight': 'Move light between neighboring stations to match every target.' },
  },
  ja: {
    notice: 'オープンソース表記とプライバシーポリシー', tools: 'it-box ツール', theme: 'ライト・ダークテーマ切り替え', guides: '使い方ガイド', about: 'サイト情報',
    siteTitle: "it-box ゲーム", languageLabel: "言語を選択", subtitle: "シンプルなブラウザーゲーム", games: "ゲーム", allGames: "すべてのゲーム", favorites: "お気に入り", search: "ゲームを検索", home: "ホーム", menu: "メニューを開閉", description: "インストール不要で遊べる無料ゲーム集です。",
    accessibility: {"directionControls": "方向操作", "up": "上へ移動", "left": "左へ移動", "down": "下へ移動", "right": "右へ移動", "flap": "羽ばたく", "connectFourBoard": "コネクトフォーの盤面", "hiddenWord": "隠された単語", "sudokuBoard": "数独の盤面", "sudokuDigits": "数字を選択", sudokuCell: (row: number, column: number) => `行 ${row + 1}、列 ${column + 1}` },
    dimensions: { '2d': '2Dゲーム', '3d': '3Dゲーム' },
    titles: {'math-challenge': '数学チャレンジ', "lights-out": "ライトアウト", "sliding-puzzle": "スライドパズル", "maze-escape": "迷路脱出", "sequence-memory": "順番記憶", "code-breaker": "色の暗号", 'orbit-runner': 'オービットランナー', "number-guessing": "数字当て", "number-baseball": "数字野球", "reaction": "反応速度テスト", "tic-tac-toe": "三目並べ", "snake": "スネーク", "2048": "2048 パズル", "minesweeper": "マインスイーパー", "memory-match": "神経衰弱", "connect-four": "コネクトフォー", "breakout": "ブロック崩し", "hangman": "ハングマン", "sokoban": "倉庫パズル", "sudoku": "数独", "flappy": "フラッピー ジャンプ", "typing": "タイピングスプリント", "prism-freight": "プリズム配送"},
    descriptions: {'math-challenge': '30種類の数学問題に挑戦しましょう。', "lights-out": "マスを押して上下左右と自身の明かりを反転し、すべて消しましょう。", "sliding-puzzle": "空白の隣の数字を動かし、1から8まで並べましょう。", "maze-escape": "隣の道を押して旗にたどり着きましょう。", "sequence-memory": "光る数字を覚えて同じ順番に押しましょう。", "code-breaker": "3色を選びましょう。◎は色と位置、◇は色だけの一致です。", 'orbit-runner': '宇宙の航路でレーンを切り替え、障害物を避けて遠くまで進みましょう。', "number-guessing": "10回以内で1から100の数字を当てましょう。", "number-baseball": "ストライクとボールを手がかりに3桁の数字を当てましょう。", "reaction": "合図が出たらすばやく反応しましょう。", "tic-tac-toe": "同じ端末で2人が交互に3×3の盤面で遊びます。", "snake": "エサを食べてヘビを伸ばし、最高得点を目指します。", "2048": "同じ数字を合体させて2048を作りましょう。", "minesweeper": "地雷を避けて安全なマスをすべて開きましょう。", "memory-match": "カードをめくって同じ絵柄のペアを探します。", "connect-four": "相手より先に自分の石を4個並べましょう。", "breakout": "パドルを動かしてブロックをすべて崩します。", "hangman": "隠された英単語を1文字ずつ当てます。", "sokoban": "箱を押してすべての目標地点に運びます。", "sudoku": "各行・列・ブロックに1から9を入れます。", "flappy": "すき間を飛び抜けて最高得点を目指します。", "typing": "課題文を速く正確に入力します。", "prism-freight": "隣の駅に光を運び、すべての駅の目標数をそろえます。"},
  },
  zh: {
    notice: '开源声明与隐私政策', tools: 'it-box 工具', theme: '切换浅色或深色主题', guides: '使用指南', about: '关于',
    siteTitle: "it-box 游戏", languageLabel: "选择语言", subtitle: "轻松上手的网页游戏", games: "游戏", allGames: "全部游戏", favorites: "收藏", search: "搜索游戏", home: "首页", menu: "展开或收起菜单", description: "无需安装即可游玩的免费网页游戏合集。",
    accessibility: {"directionControls": "方向操作", "up": "向上移动", "left": "向左移动", "down": "向下移动", "right": "向右移动", "flap": "扇动翅膀", "connectFourBoard": "四子棋棋盘", "hiddenWord": "隐藏单词", "sudokuBoard": "数独棋盘", "sudokuDigits": "选择数字", sudokuCell: (row: number, column: number) => `第 ${row + 1} 行，第 ${column + 1} 列` },
    dimensions: { '2d': '2D 游戏', '3d': '3D 游戏' },
    titles: {'math-challenge': '数学挑战', "lights-out": "熄灯游戏", "sliding-puzzle": "数字滑块", "maze-escape": "迷宫逃脱", "sequence-memory": "顺序记忆", "code-breaker": "颜色密码", 'orbit-runner': '轨道跑者', "number-guessing": "猜数字", "number-baseball": "数字棒球", "reaction": "反应速度测试", "tic-tac-toe": "井字棋", "snake": "贪吃蛇", "2048": "2048 数字谜题", "minesweeper": "扫雷", "memory-match": "翻牌配对", "connect-four": "四子棋", "breakout": "打砖块", "hangman": "猜单词", "sokoban": "推箱子", "sudoku": "数独", "flappy": "飞鸟跳跃", "typing": "打字冲刺", "prism-freight": "棱镜配送"},
    descriptions: {'math-challenge': '挑战三十种类型的数学题。', "lights-out": "点击格子切换自身和上下左右的灯，将所有灯熄灭。", "sliding-puzzle": "点击空格旁的方块，按顺序排列数字1至8。", "maze-escape": "点击相邻通道，到达旗帜。", "sequence-memory": "记住闪烁的数字并按相同顺序点击。", "code-breaker": "选择三种颜色。◎表示颜色与位置均正确，◇表示仅颜色正确。", 'orbit-runner': '在太空航道上切换车道，避开障碍，飞得更远。', "number-guessing": "在十次内猜出 1 到 100 之间的数字。", "number-baseball": "根据命中与位置提示猜出三位数字。", "reaction": "看到信号后尽快做出反应。", "tic-tac-toe": "两人在同一设备上轮流在 3×3 棋盘下棋。", "snake": "吃掉食物让蛇变长并挑战高分。", "2048": "合并相同数字，拼出 2048。", "minesweeper": "避开地雷并揭开所有安全格。", "memory-match": "翻开卡片找出所有相同图案。", "connect-four": "抢先把四枚同色棋子连成一线。", "breakout": "移动挡板打碎全部砖块。", "hangman": "逐个字母猜出隐藏的英文单词。", "sokoban": "把所有箱子推到目标点。", "sudoku": "在每行、每列和每个宫格填入 1 到 9。", "flappy": "飞过障碍间隙，刷新最高分。", "typing": "快速准确地输入指定文本。", "prism-freight": "在相邻站点之间运送光，使各站达到目标数量。"},
  },
} as const;

export function getGameLocaleCopy(value: GameLocale) {
  return copy[value];
}

export function getSiteMetadata(value: GameLocale, slug?: string) {
  const localized = copy[value];
  if (!slug) return { title: localized.siteTitle, description: localized.description };
  const title = localized.titles[slug as keyof typeof localized.titles] || slug;
  const description = localized.descriptions[slug as keyof typeof localized.descriptions] || localized.description;
  return { title: `${title} | ${localized.siteTitle}`, description };
}

export function useGameLocale() {
  const c = computed(() => copy[locale.value]);
  function setLocale(value: GameLocale) { locale.value = value; writeStored('game-site:locale', value); }
  return { locale, copy: c, setLocale, gameTitle: (slug: string) => c.value.titles[slug as keyof typeof copy.ko.titles], gameDescription: (slug: string) => c.value.descriptions[slug as keyof typeof copy.ko.descriptions] };
}
