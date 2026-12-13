import { computed } from 'vue';
import { locale } from './useGameLocale';

const text = {
  ko: {
    searchPlayer: '이름 검색', withComments: '코멘트 있는 기록', refresh: '새로고침', download: 'CSV 다운로드', copyEntry: '기록 복사', copied: '복사됨', copyError: '복사 실패', noMatches: '검색 결과가 없습니다.',
    player: '플레이어 이름', edit: '이름 수정', save: '저장', cancel: '취소', guest: '게스트',
    leaderboard: '상위 10개 기록', result: '최종 기록', prompt: '이 기록을 공개 점수판에 남길까요?',
    comment: '한 줄 코멘트 (선택, 최대 60자)', skip: '건너뛰기', loading: '기록 불러오는 중',
    failed: '기록 서버에 연결할 수 없습니다. 다시 시도해 주세요.', retry: '다시 시도',
    empty: '아직 기록이 없습니다.', saved: '점수판에 기록했어요.', outside: '상위 10위에 들지 않아 점수는 남지 않았어요.',
    outsideRank: '상위 10위에는 들지 못했지만 전체 순위에는 기록되었어요.',
    rankSummary: (rank: number, total: number) => `${rank.toLocaleString('ko')}위 / 전체 ${total.toLocaleString('ko')}개`,
    lower: '낮을수록 높은 순위', higher: '높을수록 높은 순위', nameInvalid: '이름은 1~24자로 입력하세요.',
    prism: '1~5 스테이지를 순서대로 완료한 총 이동 수로 순위를 매깁니다.',
    points: '점', moves: '회 이동', attempts: '회 시도', seconds: '초', ms: 'ms', meters: 'm', errors: '회 오답', mm: 'mm', cm: 'cm', bp: '×0.01%',
  },
  en: {
    searchPlayer: 'Search player', withComments: 'With comments', refresh: 'Refresh', download: 'Download CSV', copyEntry: 'Copy result', copied: 'Copied', copyError: 'Copy failed', noMatches: 'No matching scores.',
    player: 'Player name', edit: 'Edit name', save: 'Save', cancel: 'Cancel', guest: 'Guest',
    leaderboard: 'Top 10 scores', result: 'Final score', prompt: 'Save this result to the public leaderboard?',
    comment: 'One-line comment (optional, up to 60 characters)', skip: 'Skip', loading: 'Loading scores',
    failed: 'The records server is unavailable. Please try again.', retry: 'Retry',
    empty: 'No scores yet.', saved: 'Score added to the leaderboard.', outside: 'This score was outside the top 10 and was discarded.',
    outsideRank: 'Outside the top 10, but recorded in the all-time rankings.',
    rankSummary: (rank: number, total: number) => `#${rank.toLocaleString('en')} / ${total.toLocaleString('en')} total`,
    lower: 'Lower is better', higher: 'Higher is better', nameInvalid: 'Enter a name with 1–24 characters.',
    prism: 'Complete stages 1–5 in order to rank by total moves.',
    points: 'points', moves: 'moves', attempts: 'attempts', seconds: 'seconds', ms: 'ms', meters: 'm', errors: 'wrong guesses', mm: 'mm', cm: 'cm', bp: '×0.01%',
  },
  ja: {
    searchPlayer: '名前で検索', withComments: 'コメント付き', refresh: '更新', download: 'CSVを保存', copyEntry: '記録をコピー', copied: 'コピーしました', copyError: 'コピーできません', noMatches: '一致する記録はありません。',
    player: 'プレイヤー名', edit: '名前を編集', save: '保存', cancel: 'キャンセル', guest: 'ゲスト',
    leaderboard: 'ランキング上位10件', result: '最終記録', prompt: 'この記録を公開ランキングに登録しますか？',
    comment: 'コメント（任意・1行・60文字まで）', skip: 'スキップ', loading: '記録を読み込み中',
    failed: '記録サーバーに接続できません。もう一度お試しください。', retry: '再試行',
    empty: '記録はまだありません。', saved: 'ランキングに登録しました。', outside: '上位10件に入らなかったため、記録は保存されませんでした。',
    outsideRank: '上位10件には入りませんでしたが、総合順位に記録されました。',
    rankSummary: (rank: number, total: number) => `${rank.toLocaleString('ja')}位 / 全${total.toLocaleString('ja')}件`,
    lower: '数値が低いほど上位', higher: '数値が高いほど上位', nameInvalid: '名前は1～24文字で入力してください。',
    prism: 'ステージ1～5を順番にクリアした合計手数で順位が決まります。',
    points: '点', moves: '手', attempts: '回', seconds: '秒', ms: 'ms', meters: 'm', errors: '回間違い', mm: 'mm', cm: 'cm', bp: '×0.01%',
  },
  zh: {
    searchPlayer: '搜索昵称', withComments: '仅看有留言的记录', refresh: '刷新', download: '下载 CSV', copyEntry: '复制成绩', copied: '已复制', copyError: '复制失败', noMatches: '没有匹配的成绩。',
    player: '玩家昵称', edit: '修改昵称', save: '保存', cancel: '取消', guest: '访客',
    leaderboard: '排行榜前十名', result: '最终成绩', prompt: '要将此成绩提交到公开排行榜吗？',
    comment: '单行留言（选填，最多60字）', skip: '跳过', loading: '正在加载成绩',
    failed: '无法连接成绩服务器，请重试。', retry: '重试',
    empty: '暂无成绩。', saved: '成绩已加入排行榜。', outside: '成绩未进入前十，因此未保存。',
    outsideRank: '未进入前十，但已计入总榜排名。',
    rankSummary: (rank: number, total: number) => `第 ${rank.toLocaleString('zh')} 名 / 共 ${total.toLocaleString('zh')} 条`,
    lower: '数值越小排名越高', higher: '数值越大排名越高', nameInvalid: '请输入1至24个字符的昵称。',
    prism: '按顺序完成第1至5关，按总步数排名。',
    points: '分', moves: '步', attempts: '次尝试', seconds: '秒', ms: '毫秒', meters: '米', errors: '次猜错', mm: 'mm', cm: 'cm', bp: '×0.01%',
  },
};

export const recordCopy = computed(() => text[locale.value]);
const singleLine = /^[^\p{Cc}\u2028\u2029]*$/u;

export function validRecordText(value: string, max: number) {
  return singleLine.test(value) && Array.from(value.trim()).length <= max;
}

export const validPlayerName = (name: string) => Boolean(name.trim()) && validRecordText(name, 24);
