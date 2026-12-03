import type { GameLocale } from '../../composables/useGameLocale';

const languages: GameLocale[] = ['ko', 'en', 'ja', 'zh'];
interface Topic {
  names: string[];
  build: (a: number, b: number) => [string, number];
}
function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}
export const topics: Topic[] = [
  { names: ['덧셈', 'Addition', '足し算', '加法'], build: (a, b) => [`${a} + ${b}`, a + b] },
  { names: ['뺄셈', 'Subtraction', '引き算', '减法'], build: (a, b) => [`${a} − ${b}`, a - b] },
  { names: ['곱셈', 'Multiplication', '掛け算', '乘法'], build: (a, b) => [`${a} × ${b}`, a * b] },
  { names: ['나눗셈', 'Division', '割り算', '除法'], build: (a, b) => [`${a * b} ÷ ${b}`, a] },
  {
    names: ['나머지', 'Remainder', '余り', '余数'],
    build: (a, b) => [`${a * 3 + 1} mod ${b + 1}`, (a * 3 + 1) % (b + 1)],
  },
  { names: ['제곱', 'Squares', '平方', '平方'], build: (a, _b) => [`${a}²`, a * a] },
  { names: ['세제곱', 'Cubes', '立方', '立方'], build: (a, _b) => [`${a}³`, a ** 3] },
  { names: ['제곱근', 'Square roots', '平方根', '平方根'], build: (a, _b) => [`√${a * a}`, a] },
  {
    names: ['연산 순서', 'Order of operations', '計算の順序', '运算顺序'],
    build: (a, b) => [`${a} + ${b} × 3`, a + b * 3],
  },
  {
    names: ['괄호 계산', 'Parentheses', 'かっこの計算', '括号运算'],
    build: (a, b) => [`(${a} + ${b}) × 3`, (a + b) * 3],
  },
  {
    names: ['일차방정식', 'Linear equations', '一次方程式', '一元一次方程'],
    build: (a, b) => [`${b}x + 2 = ${a * b + 2}   x = ?`, a],
  },
  {
    names: ['절댓값', 'Absolute value', '絶対値', '绝对值'],
    build: (a, b) => [`| ${a} − ${b * 2} |`, Math.abs(a - b * 2)],
  },
  {
    names: ['최대공약수', 'Greatest common divisor', '最大公約数', '最大公因数'],
    build: (a, b) => [`GCD(${2 * a}, ${2 * b})`, 2 * gcd(a, b)],
  },
  {
    names: ['최소공배수', 'Least common multiple', '最小公倍数', '最小公倍数'],
    build: (a, b) => [`LCM(${a}, ${b})`, (a * b) / gcd(a, b)],
  },
  {
    names: ['분수의 양', 'Fraction of a quantity', '分数の量', '一个数的几分之几'],
    build: (a, b) => [`1/${b + 1} × ${a * (b + 1)}`, a],
  },
  { names: ['백분율', 'Percentages', '百分率', '百分比'], build: (a, b) => [`${a * 5}% × ${20 * b}`, a * b] },
  {
    names: ['산술 평균', 'Arithmetic mean', '平均値', '算术平均数'],
    build: (a, b) => [`(${a}, ${a + b}, ${a + 2 * b})`, a + b],
  },
  { names: ['중앙값', 'Median', '中央値', '中位数'], build: (a, b) => [`(${a + b}, ${a}, ${a + 2 * b})`, a + b] },
  {
    names: ['등차수열', 'Arithmetic sequences', '等差数列', '等差数列'],
    build: (a, b) => [`${a}, ${a + b}, ${a + 2 * b}, ?`, a + 3 * b],
  },
  {
    names: ['등비수열', 'Geometric sequences', '等比数列', '等比数列'],
    build: (a, _b) => [`${a}, ${a * 2}, ${a * 4}, ?`, a * 8],
  },
  {
    names: ['직사각형 넓이', 'Rectangle area', '長方形の面積', '长方形面积'],
    build: (a, b) => [`▭   ${a} cm × ${b} cm → ? cm²`, a * b],
  },
  {
    names: ['직사각형 둘레', 'Rectangle perimeter', '長方形の周長', '长方形周长'],
    build: (a, b) => [`▭   ${a} cm × ${b} cm → ? cm`, 2 * (a + b)],
  },
  {
    names: ['삼각형 넓이', 'Triangle area', '三角形の面積', '三角形面积'],
    build: (a, b) => [`△   b = ${2 * a} cm, h = ${b} cm → ? cm²`, a * b],
  },
  {
    names: ['직육면체 부피', 'Cuboid volume', '直方体の体積', '长方体体积'],
    build: (a, b) => [`${a} cm × ${b} cm × 3 cm → ? cm³`, a * b * 3],
  },
  {
    names: ['시간 환산', 'Time conversion', '時間の換算', '时间换算'],
    build: (a, b) => [`${a} h + ${b} min → ? min`, 60 * a + b],
  },
  {
    names: ['길이 환산', 'Length conversion', '長さの換算', '长度换算'],
    build: (a, b) => [`${a} m + ${b} cm → ? cm`, 100 * a + b],
  },
  {
    names: ['이진수 읽기', 'Binary to decimal', '二進数を読む', '二进制转十进制'],
    build: (a, b) => [`${(a * b).toString(2)}₂ → ?₁₀`, a * b],
  },
  {
    names: ['십육진수 읽기', 'Hexadecimal to decimal', '十六進数を読む', '十六进制转十进制'],
    build: (a, b) => [`${(16 * a + b).toString(16).toUpperCase()}₁₆ → ?₁₀`, 16 * a + b],
  },
  { names: ['계승', 'Factorials', '階乗', '阶乘'], build: (a, _b) => [`${(a % 5) + 2}!`, [2, 6, 24, 120, 720][a % 5]] },
  {
    names: ['삼각수', 'Triangular numbers', '三角数', '三角数'],
    build: (a, _b) => [`1 + 2 + … + ${a + 3}`, ((a + 3) * (a + 4)) / 2],
  },
];
export function topicName(topic: Topic, locale: GameLocale) {
  return topic.names[languages.indexOf(locale)];
}
