---
title: 한/영 전환을 잊고 친 영타를 한글로 바꾸기 (두벌식 변환 코드)
description: gksrmf처럼 영문 상태로 친 한글을 되돌리는 원리를 두벌식 키 배열, 받침이 다음 글자로 넘어가는 규칙, 겹모음과 겹받침 순서로 정리하고, JavaScript 변환 코드와 검색어 자동 제안에 쓸 때 주의할 점을 함께 짚습니다.
date: 2026-12-25
tools: ['/hangul-keyboard-converter', '/hangul-jamo-tool']
---

## gksrmf는 한글입니다

한/영 키를 누르지 않은 채 `한글`을 치면 화면에는 `gksrmf`가 찍힙니다. 키보드의 같은 키가 한글 상태에서는 자모를, 영문 상태에서는 알파벳을 입력하기 때문입니다. 반대로 영문 상태여야 할 비밀번호 입력란에 한글 상태로 `hello`를 치면 `ㅗ디ㅣㅐ`가 들어갑니다.

키를 누른 순서는 그대로 남아 있으므로, 두벌식 키 배열만 알면 원래 의도한 글자를 되살릴 수 있습니다. 변환은 두 단계입니다.

1. 알파벳 하나하나를 두벌식 자모로 바꿉니다.
2. 자모 열을 초성, 중성, 종성 순서로 모아 음절로 조합합니다.

첫 단계는 표 하나로 끝나고, 실제로 까다로운 부분은 두 번째 단계입니다.

## 두벌식 키 배열

두벌식 표준 자판은 왼손 쪽에 자음, 오른손 쪽에 모음을 둡니다.

| 키 | 자모 | 키 | 자모 | 키 | 자모 |
| --- | --- | --- | --- | --- | --- |
| q w e r t | ㅂ ㅈ ㄷ ㄱ ㅅ | y u i o p | ㅛ ㅕ ㅑ ㅐ ㅔ | Q W E R T | ㅃ ㅉ ㄸ ㄲ ㅆ |
| a s d f g | ㅁ ㄴ ㅇ ㄹ ㅎ | h j k l | ㅗ ㅓ ㅏ ㅣ | O P | ㅒ ㅖ |
| z x c v | ㅋ ㅌ ㅊ ㅍ | b n m | ㅠ ㅜ ㅡ | | |

Shift를 누르면 달라지는 키는 쌍자음 다섯 개와 ㅒ, ㅖ뿐입니다. 나머지 대문자는 소문자와 같은 자모로 처리합니다. Caps Lock이 켜진 상태로 친 글자도 이 규칙으로 대부분 살릴 수 있습니다.

```js
const KEY_TO_JAMO = {
  q: 'ㅂ', w: 'ㅈ', e: 'ㄷ', r: 'ㄱ', t: 'ㅅ', y: 'ㅛ', u: 'ㅕ', i: 'ㅑ', o: 'ㅐ', p: 'ㅔ',
  a: 'ㅁ', s: 'ㄴ', d: 'ㅇ', f: 'ㄹ', g: 'ㅎ', h: 'ㅗ', j: 'ㅓ', k: 'ㅏ', l: 'ㅣ',
  z: 'ㅋ', x: 'ㅌ', c: 'ㅊ', v: 'ㅍ', b: 'ㅠ', n: 'ㅜ', m: 'ㅡ',
  Q: 'ㅃ', W: 'ㅉ', E: 'ㄸ', R: 'ㄲ', T: 'ㅆ', O: 'ㅒ', P: 'ㅖ',
};

const toJamo = text =>
  [...text].map(ch => KEY_TO_JAMO[ch] ?? KEY_TO_JAMO[ch.toLowerCase()] ?? ch);

toJamo('gksrmf').join(''); // 'ㅎㅏㄴㄱㅡㄹ'
```

## 자모를 음절로 모으는 규칙

`ㅎㅏㄴㄱㅡㄹ`을 `한글`로 모으려면 각 자음이 받침인지 다음 글자의 초성인지 정해야 합니다. 판단 기준은 그 자음 바로 뒤에 무엇이 오느냐입니다.

- **자음 뒤에 모음이 오면** 그 자음은 다음 글자의 초성입니다. `ㄷㅏㄹㄱㅏ`(ekfrk)에서 ㄹ 뒤의 ㄱ은 모음 ㅏ를 만나므로 받침이 아니라 초성이 되어 `달가`가 됩니다.
- **자음 뒤에 자음이 오거나 문자열이 끝나면** 그 자음은 받침입니다.
- **겹받침**은 받침 자리에 두 자음이 연달아 오고, 두 번째 자음 뒤에 모음이 없을 때만 만듭니다. `ekfr`는 `닭`이지만 `ekfrk`는 `달가`입니다.
- **겹모음**은 ㅗ+ㅏ=ㅘ처럼 정해진 일곱 쌍만 합칩니다. ㅗ+ㅓ처럼 짝이 없는 모음은 합치지 않습니다.
- **ㄸ, ㅃ, ㅉ**는 받침이 될 수 없어서 항상 다음 글자의 초성으로 보냅니다.

조합한 자모는 유니코드 공식으로 한 글자가 됩니다. 완성형 한글은 `가`(U+AC00)부터 초성 19개 × 중성 21개 × 종성 28개 순서로 놓여 있으므로, 세 자모의 번호만 알면 코드 값을 계산할 수 있습니다.

```js
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const JONG = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'; // 맨 앞 공백은 받침 없음

const compose = (cho, jung, jong = '') =>
  String.fromCharCode(
    0xAC00 + (CHO.indexOf(cho) * 21 + JUNG.indexOf(jung)) * 28 + JONG.indexOf(jong || ' '),
  );

compose('ㅎ', 'ㅏ', 'ㄴ'); // '한'
```

## 전체 변환 코드

위 규칙을 그대로 옮긴 함수입니다. 앞의 `toJamo`, `CHO`, `JUNG`, `JONG`, `compose`를 함께 씁니다.

```js
const DOUBLE_VOWEL = { ㅗㅏ: 'ㅘ', ㅗㅐ: 'ㅙ', ㅗㅣ: 'ㅚ', ㅜㅓ: 'ㅝ', ㅜㅔ: 'ㅞ', ㅜㅣ: 'ㅟ', ㅡㅣ: 'ㅢ' };
const DOUBLE_FINAL = {
  ㄱㅅ: 'ㄳ', ㄴㅈ: 'ㄵ', ㄴㅎ: 'ㄶ', ㄹㄱ: 'ㄺ', ㄹㅁ: 'ㄻ', ㄹㅂ: 'ㄼ',
  ㄹㅅ: 'ㄽ', ㄹㅌ: 'ㄾ', ㄹㅍ: 'ㄿ', ㄹㅎ: 'ㅀ', ㅂㅅ: 'ㅄ',
};

const isOne = (set, j) => j !== undefined && j.length === 1 && j !== ' ' && set.includes(j);
const isVowel = j => isOne(JUNG, j);

function engToKor(text) {
  const jamo = toJamo(text);
  let out = '';
  let i = 0;
  while (i < jamo.length) {
    const cho = jamo[i];
    if (!isOne(CHO, cho) || !isVowel(jamo[i + 1])) {
      out += cho; // 음절을 시작할 수 없으면 그대로 둡니다.
      i += 1;
      continue;
    }
    let jung = jamo[i + 1];
    i += 2;
    if (DOUBLE_VOWEL[jung + jamo[i]]) {
      jung = DOUBLE_VOWEL[jung + jamo[i]];
      i += 1;
    }
    let jong = '';
    if (isOne(JONG, jamo[i]) && !isVowel(jamo[i + 1])) {
      jong = jamo[i];
      i += 1;
      if (DOUBLE_FINAL[jong + jamo[i]] && !isVowel(jamo[i + 1])) {
        jong = DOUBLE_FINAL[jong + jamo[i]];
        i += 1;
      }
    }
    out += compose(cho, jung, jong);
  }
  return out;
}

engToKor('dkssudgktpdy'); // '안녕하세요'
engToKor('vmfhrmfoald'); // '프로그래밍'
engToKor('rkqtdl'); // '값이'
engToKor('ekfrk'); // '달가'
engToKor('Rkcl'); // '까치'
```

`JONG`에는 ㄸ, ㅃ, ㅉ가 없으므로 이 세 자음은 받침 검사에서 자연스럽게 빠집니다. 숫자, 공백, 문장부호는 표에 없어서 그대로 통과합니다.

## 반대 방향: 한글을 원래 키로

비밀번호를 한글 상태로 친 사용자에게 "영문으로 바꿔서 다시 입력하세요"라고 안내하려면 반대 방향 변환이 필요합니다. 음절을 초성, 중성, 종성 번호로 나누고, 겹모음과 겹받침은 두 자모로 다시 풀어 키로 바꿉니다.

```js
const JAMO_TO_KEY = Object.fromEntries(Object.entries(KEY_TO_JAMO).map(([k, j]) => [j, k]));
const SPLIT = Object.fromEntries(
  [...Object.entries(DOUBLE_VOWEL), ...Object.entries(DOUBLE_FINAL)].map(([pair, j]) => [j, pair]),
);

function korToEng(text) {
  let out = '';
  for (const ch of text.normalize('NFC')) {
    const code = ch.charCodeAt(0) - 0xAC00;
    let jamo = SPLIT[ch] ?? ch;
    if (code >= 0 && code < 11172) {
      const jung = JUNG[Math.floor(code / 28) % 21];
      const jong = JONG[code % 28].trim();
      jamo = CHO[Math.floor(code / 588)] + (SPLIT[jung] ?? jung) + (SPLIT[jong] ?? jong);
    }
    out += [...jamo].map(j => JAMO_TO_KEY[j] ?? j).join('');
  }
  return out;
}

korToEng('괜찮아'); // 'rhoscksgdk'
korToEng('ㅗ디ㅣㅐ'); // 'hello'
```

맥에서 복사한 한글은 자모가 분리된 NFD 형태일 수 있어서, 먼저 `normalize('NFC')`로 음절을 합친 뒤 계산합니다.

## 자동으로 바꿀지 판단하기

검색창에서 `gksrmf`를 받았을 때 "한글을 찾으셨나요?"라고 제안하려면 입력이 영타 실수인지 먼저 가려야 합니다. 쓸 만한 기준은 변환 결과가 낱자 없이 완성된 음절로만 이루어지는지입니다. 실제 영어 단어는 모음 키가 연달아 오거나 자음 키로 끝나는 경우가 많아서, 변환하면 대개 낱자가 남습니다.

```js
function looksLikeHangulTypo(text) {
  if (!/^[a-zA-Z\s]+$/.test(text)) return false;
  const converted = engToKor(text).replace(/\s/g, '');
  return converted.length > 0 && /^[가-힣]+$/.test(converted);
}

looksLikeHangulTypo('gksrmf'); // true  → 한글
looksLikeHangulTypo('apple'); // false → 메ㅔㅣㄷ
looksLikeHangulTypo('hello'); // false → ㅗ디ㅣㅐ
looksLikeHangulTypo('go'); // true  → 해 (진짜 영어 단어)
```

마지막 예처럼 짧은 영어 단어는 우연히 완성된 음절이 되기도 합니다. `go`는 `해`, `do`는 `애`가 됩니다. 그래서 입력을 몰래 바꾸기보다 원래 검색 결과를 보여 주면서 변환 결과를 제안으로 띄우는 편이 안전합니다. 서너 글자 미만은 제안하지 않거나, 영어 단어 목록이나 검색 기록과 함께 판단하면 오탐이 크게 줄어듭니다.

## 한계와 주의할 점

- **세벌식은 다른 표가 필요합니다.** 위 코드는 두벌식 표준 자판만 압니다. 세벌식 사용자의 입력은 엉뚱한 자모로 바뀝니다.
- **한/영 상태는 미리 알 수 없습니다.** 브라우저에는 지금 입력기가 한글 상태인지 알려 주는 표준 API가 없습니다. 결과를 보고 사후에 고치는 방식이 현실적입니다.
- **섞인 문장은 나눠서 바꿔야 합니다.** `React dkssud`처럼 영어와 영타가 섞이면 문장 전체를 바꿀 때 영어도 깨집니다. 단어 단위로 `looksLikeHangulTypo`를 적용한 뒤 해당 단어만 바꾸세요.
- **비밀번호를 서버에서 바꿔 보지 마세요.** 비밀번호가 틀렸을 때 서버가 영타 변환본으로 다시 시도하면 사실상 하나의 계정에 비밀번호를 두 개 허용하는 셈입니다. 안내는 화면에서만 하고, 다시 입력은 사용자가 하게 두는 것이 좋습니다.

## 바로 확인하기

코드를 짜기 전에 특정 문자열이 어떻게 바뀌는지 보고 싶다면 한/영 자판 오타 복구 도구에 붙여 넣어 보세요. 영타 → 한글과 한글 → 영타를 모두 지원하고, 이 글의 규칙과 같은 방식으로 받침과 겹받침을 처리합니다. 변환 결과가 어떤 자모로 이루어졌는지 따져 보려면 한글 자모 분리·초성 추출 도구로 음절마다 초성, 중성, 종성을 나눠 볼 수 있습니다.
