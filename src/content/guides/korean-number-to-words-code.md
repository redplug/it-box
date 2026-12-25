---
title: 숫자를 한글 금액으로 바꾸기 (만 단위 읽기, 금 ○○원정, JavaScript 코드)
description: 1234000을 백이십삼만사천이나 금 일백이십삼만사천원정으로 바꾸는 규칙을 네 자리 묶음, 1을 쓰는 자리, 0으로만 된 묶음 순서로 정리하고, 큰 금액에서 Number가 틀리는 문제와 한글 금액을 숫자로 되돌리는 코드까지 다룹니다.
date: 2026-12-25
tools: ['/korean-number-converter', '/vat-calculator', '/loan-calculator']
---

## 같은 금액, 네 가지 표기

견적서, 계약서, 영수증을 만들다 보면 숫자 하나를 여러 방식으로 적어야 합니다.

| 표기 | 1234567898의 예 | 어디서 쓰나요 |
| --- | --- | --- |
| 한글 읽기 | 십이억 삼천사백오십육만 칠천팔백구십팔 | 본문, 음성 안내 |
| 금액 표기 | 금 일십이억삼천사백오십육만칠천팔백구십팔원정 | 계약서, 영수증, 세금계산서 |
| 단위 혼합 | 12억 3,456만 7,898 | 화면, 기사, 요약 |
| 쉼표 | 1,234,567,898 | 표, 회계 |

쉼표는 세 자리마다 찍지만, 한글로 읽을 때는 네 자리마다 만, 억, 조, 경이 붙습니다. 이 차이 때문에 쉼표 표기를 그대로 읽으려 하면 자꾸 헷갈립니다. 한글 표기를 만드는 코드는 항상 네 자리 묶음에서 시작합니다.

## 네 자리씩 끊어 읽습니다

숫자를 뒤에서부터 네 자리씩 나누면 각 묶음에 단위가 하나씩 붙습니다.

```
12 | 3456 | 7898
억    만     (없음)
```

각 묶음 안에서는 천, 백, 십, 일의 자리를 읽고, 묶음 뒤에 큰 단위를 붙입니다. `3456`은 `삼천사백오십육`이고 뒤에 `만`이 붙어 `삼천사백오십육만`이 됩니다. 여기에 규칙 세 가지만 더하면 됩니다.

- **0인 자리는 읽지 않습니다.** `5045`는 `오천사십오`입니다. `영`은 숫자 전체가 0일 때만 씁니다.
- **0으로만 된 묶음은 단위째 건너뜁니다.** `100000001`은 `1 | 0000 | 0001`이므로 `일억일`입니다. `일억영만일`이 되지 않게 해야 합니다.
- **1을 쓸지는 용도에 따라 다릅니다.** 읽을 때는 `십`, `백`, `천`, `만`이라고 하지만, 금액 표기에서는 `일십`, `일백`, `일천`, `일만`처럼 1을 빠짐없이 씁니다. 억 이상은 읽을 때도 `일억`, `일조`라고 합니다.

## 변환 코드

입력을 숫자가 아니라 문자열로 받는 이유는 아래에서 설명합니다.

```js
const DIGITS = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
const SMALL = ['', '십', '백', '천'];
const BIG = ['', '만', '억', '조', '경'];

function toKorean(value, { amount = false } = {}) {
  const digits = String(value).replace(/[,\s]/g, '').replace(/^0+(?=\d)/, '');
  if (!/^\d+$/.test(digits)) throw new Error('숫자만 넣어 주세요');
  if (digits.length > 20) throw new Error('경 단위(20자리)까지만 지원합니다');
  if (digits === '0') return amount ? '금 영원정' : '영';

  const groups = [];
  for (let end = digits.length; end > 0; end -= 4) {
    groups.unshift(digits.slice(Math.max(0, end - 4), end));
  }

  let words = '';
  groups.forEach((group, index) => {
    const unit = groups.length - 1 - index;
    if (/^0+$/.test(group)) return; // 0000 묶음은 단위째 건너뜁니다.

    let part = '';
    [...group].forEach((ch, i) => {
      const digit = Number(ch);
      const place = group.length - 1 - i;
      if (digit === 0) return;
      // 읽을 때는 십·백·천 앞의 일을 생략하고, 금액 표기에서는 씁니다.
      part += (digit === 1 && place > 0 && !amount ? '' : DIGITS[digit]) + SMALL[place];
    });
    // 맨 앞의 10000은 '만'으로 읽습니다. 억 이상과 금액 표기는 '일억', '일만'입니다.
    if (part === '일' && unit === 1 && !amount && words === '') part = '';
    words += part + BIG[unit];
  });
  return amount ? `금 ${words}원정` : words;
}

toKorean('1234000'); // '백이십삼만사천'
toKorean('1234000', { amount: true }); // '금 일백이십삼만사천원정'
toKorean('10000'); // '만'
toKorean('100000001'); // '일억일'
toKorean('1,000,010,000'); // '십억일만'
```

마지막 예에서 뒤쪽의 `만`은 맨 앞이 아니므로 `일만`으로 읽습니다. `10000`(만), `15000`(만오천)처럼 숫자가 1만으로 시작할 때만 관용에 따라 일을 빼고 `만`이라고 합니다.

## 큰 금액은 Number로 받지 마세요

JavaScript의 `Number`는 2^53 - 1, 즉 9,007,199,254,740,991까지만 정수를 정확하게 표현합니다. 약 9천조를 넘으면 마지막 자리가 조용히 바뀝니다.

```js
Number.MAX_SAFE_INTEGER; // 9007199254740991
String(9007199254740993); // '9007199254740992'
```

원화 금액이 9천조를 넘을 일은 드물지만, 국가 예산이나 누적 거래액을 다루거나 입력값을 검증할 때는 충분히 만납니다. 위 함수는 문자열을 한 글자씩 읽기 때문에 이 한계와 상관없습니다. 계산이 필요하면 `BigInt`를 쓰고, `Number`로 바꾸는 단계를 아예 거치지 않는 것이 안전합니다. 소수점이 있는 금액은 원 단위 정수로 먼저 맞춘 뒤 바꾸세요.

## 띄어 쓸까, 붙여 쓸까

한글 맞춤법 제44항은 수를 적을 때 만 단위로 띄어 쓰도록 정합니다. 그래서 문장 안에서는 `십이억 삼천사백오십육만 칠천팔백구십팔`처럼 씁니다. 반면 금액을 적을 때는 변조를 막기 위해 붙여 쓰는 것이 관례라고 국립국어원이 설명합니다. 금액 표기 결과가 띄어쓰기 없이 한 덩어리인 이유입니다.

만 단위 띄어쓰기가 필요하면 묶음마다 공백을 넣으면 됩니다. 위 함수에서 `words += part + BIG[unit]` 대신 묶음 결과를 배열에 모아 `join(' ')`으로 이으면 됩니다.

## 화면용 단위 혼합 표기

`12억 3,456만 7,898`처럼 숫자와 단위를 섞는 표기도 네 자리 묶음을 그대로 씁니다.

```js
function toMixedUnits(value) {
  const digits = String(value).replace(/[,\s]/g, '');
  const groups = [];
  for (let end = digits.length; end > 0; end -= 4) {
    groups.unshift(digits.slice(Math.max(0, end - 4), end));
  }
  return groups
    .map((g, i) => [g.replace(/^0+/, ''), BIG[groups.length - 1 - i]])
    .filter(([g]) => g !== '')
    .map(([g, unit]) => g.replace(/\B(?=\d{3}$)/, ',') + unit)
    .join(' ') || '0';
}

toMixedUnits('1234567898'); // '12억 3,456만 7,898'
toMixedUnits('100000001'); // '1억 1'
```

`Intl.NumberFormat('ko-KR', { notation: 'compact' })`를 쓰면 `123456789`가 `1.2억`으로 나옵니다. 대략적인 크기를 보여 주는 데는 편하지만 값을 반올림하므로, 금액을 정확히 보여 줘야 하는 곳에는 맞지 않습니다.

## 한글 금액을 숫자로 되돌리기

사용자가 `3억 5천만`이나 `일금 오십오만팔천이백구십육원정`을 입력하는 화면이라면 반대 방향 변환이 필요합니다. 묶음 값을 모으다가 만, 억 같은 큰 단위를 만나면 그 자리에서 곱해 더합니다.

```js
const NUM = '영일이삼사오육칠팔구';
const SMALL_EXP = { 십: 1n, 백: 2n, 천: 3n };
const BIG_EXP = { 만: 4n, 억: 8n, 조: 12n, 경: 16n };

function fromKorean(text) {
  const cleaned = text.replace(/[\s,]/g, '').replace(/^일?금/, '').replace(/원정?$/, '');
  const tokens = cleaned.match(/\d+|[영일이삼사오육칠팔구십백천만억조경]/g);
  if (!tokens || tokens.join('') !== cleaned) throw new Error('읽을 수 없는 표기입니다');

  let total = 0n;
  let group = 0n; // 지금 읽는 네 자리 묶음
  let num = null; // 단위를 기다리는 숫자
  for (const t of tokens) {
    if (/^\d+$/.test(t)) num = BigInt(t);
    else if (NUM.includes(t)) num = BigInt(NUM.indexOf(t));
    else if (t in SMALL_EXP) {
      group += (num ?? 1n) * 10n ** SMALL_EXP[t];
      num = null;
    }
    else {
      group += num ?? 0n;
      total += (group || 1n) * 10n ** BIG_EXP[t];
      group = 0n;
      num = null;
    }
  }
  return total + group + (num ?? 0n);
}

fromKorean('3억 5천만'); // 350000000n
fromKorean('일금 오십오만팔천이백구십육원정'); // 558296n
fromKorean('12억3456만7890'); // 1234567890n
```

이 코드는 올바른 표기만 들어온다고 가정합니다. `억만`처럼 단위 순서가 뒤집히거나 `5천12345`처럼 자리가 넘치는 입력도 숫자를 내놓으므로, 사용자 입력을 받는 곳이라면 큰 단위가 점점 작아지는지, 십·백·천이 한 묶음 안에서 내림차순인지 함께 검사하세요. 가장 확실한 방법은 숫자로 바꾼 값을 다시 `toKorean`으로 돌려 사용자에게 보여 주고 확인받는 것입니다.

## 계약서에 쓰기 전에

금액을 숫자와 한글로 함께 적는 이유는 둘을 대조해 변조를 알아채기 위해서입니다. 그러니 코드로 만든 한글 금액도 숫자와 한 번 더 맞춰 보는 것이 좋습니다. `fromKorean(toKorean(x, { amount: true }))`가 원래 값과 같은지 테스트로 확인해 두면 변환 함수를 고칠 때 실수를 잡을 수 있습니다. 문서 양식이 띄어쓰기나 `일금`, `정` 같은 표기를 따로 정해 두었다면 그 양식을 따르세요.

## 바로 확인하기

코드를 쓰기 전에 특정 금액이 어떻게 나오는지 보고 싶다면 숫자 ↔ 한글 금액 변환기에 넣어 보세요. 한글 읽기, 금액 표기, 단위 혼합 표기, 쉼표 표기가 한 번에 나오고, 한글 금액을 붙여 넣으면 숫자로 되돌려 줍니다. 공급가액과 부가세를 나눈 뒤 금액을 적어야 한다면 부가세 계산기로, 대출 원리금을 한글로 적어야 한다면 대출 상환 계산기로 먼저 금액을 확인하면 됩니다.
