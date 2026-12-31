---
title: 한글 가나다순 정렬하기 (sort, localeCompare, Intl.Collator, DB 정렬 규칙)
description: JavaScript sort()로 한글과 영문, 숫자가 섞인 목록을 정렬하면 순서가 어긋나는 이유를 유니코드 순서로 설명하고, Intl.Collator의 ko 정렬과 숫자 정렬, 실행 환경마다 달라지는 localeCompare, 초성 색인 묶기, PostgreSQL과 MySQL 정렬 규칙까지 예제로 정리합니다.
date: 2026-12-31
tools: ['/list-converter', '/hangul-jamo-tool', '/unicode-normalizer']
---

## sort()만 써도 가나다순은 맞습니다

완성형 한글 글자는 유니코드에서 초성, 중성, 종성 순서로 배치되어 있고, 그 순서가 사전의 자모 순서와 같습니다. 초성은 ㄱ, ㄲ, ㄴ, ㄷ… 순이고 중성은 ㅏ, ㅐ, ㅑ, ㅒ, ㅓ… 순입니다. 그래서 완성형 한글만 있는 목록은 인자 없는 `sort()`로도 가나다순이 됩니다.

```js
['홍길동', '김철수', '까치', '강감찬'].sort(); // ['강감찬', '김철수', '까치', '홍길동']
```

문제는 목록에 다른 문자가 섞일 때입니다. 인자 없는 `sort()`는 문자열을 UTF-16 코드 값 순서로 비교하기 때문에 다음과 같은 결과가 나옵니다.

```js
const names = ['홍길동', 'Zoe', '김철수', 'alice', '2호점', '10호점', '강감찬', 'Bob', '까치', 'ㄱ'];

[...names].sort(); // ['10호점', '2호점', 'Bob', 'Zoe', 'alice', 'ㄱ', '강감찬', '김철수', '까치', '홍길동']
```

- **숫자:** `10호점`이 `2호점`보다 앞에 옵니다. 첫 글자 `1`과 `2`만 비교하기 때문입니다.
- **영문 대소문자:** 대문자 A~Z(U+0041~)가 소문자 a~z(U+0061~)보다 앞이라 `Zoe`가 `alice`보다 먼저 나옵니다.
- **자음만 있는 항목:** `ㄱ` 같은 호환 자모(U+3131~)는 완성형 한글(U+AC00~)보다 앞에 모여 있습니다. 그래서 `ㄱ`, `ㄲ`, `ㄴ`이 `가`보다 모두 먼저 나오고, `ㄲ`과 `까`가 서로 떨어집니다.

## Intl.Collator('ko')로 정렬하기

언어별 정렬 규칙을 쓰려면 `Intl.Collator`를 만들고 그 `compare` 함수를 `sort`에 넘깁니다. `numeric: true`를 주면 숫자 부분을 수의 크기로 비교합니다.

```js
const collator = new Intl.Collator('ko', { numeric: true });

[...names].sort(collator.compare); // ['2호점', '10호점', 'ㄱ', '강감찬', '김철수', '까치', '홍길동', 'alice', 'Bob', 'Zoe']
```

결과를 보면 세 가지가 바뀌었습니다. 숫자가 크기 순으로 놓이고, 영문은 대소문자를 가리지 않고 알파벳 순으로 놓이며, 자음 `ㄱ`이 `가`로 시작하는 항목 바로 앞으로 옵니다. 그리고 `ko` 규칙에서는 한글이 영문보다 앞에 옵니다. 같은 목록을 `en`으로 정렬하면 영문이 먼저 나옵니다.

```js
[...names].sort(new Intl.Collator('en', { numeric: true }).compare); // ['2호점', '10호점', 'alice', 'Bob', 'Zoe', 'ㄱ', '강감찬', '김철수', '까치', '홍길동']
```

객체 배열은 비교할 값을 꺼내서 넘기면 됩니다.

```js
const users = [{ name: '이영희' }, { name: '김철수' }, { name: '박민수' }];
users.sort((a, b) => collator.compare(a.name, b.name));
users.map(u => u.name); // ['김철수', '박민수', '이영희']
```

## localeCompare는 실행 환경을 탑니다

`a.localeCompare(b)`처럼 언어를 지정하지 않으면 실행 환경의 기본 언어 규칙이 쓰입니다. 브라우저에서는 사용자의 언어 설정을, Node.js에서는 서버의 `LANG` 같은 환경 변수를 따릅니다. Node.js 22에서 확인하면 같은 코드가 환경에 따라 다른 순서를 냅니다.

```
LANG=ko_KR.UTF-8 → [ '가', 'A', 'b' ]
LANG=en_US.UTF-8 → [ 'A', 'b', '가' ]
```

개발 PC에서는 한글이 먼저 나오는데 운영 서버나 CI에서는 영문이 먼저 나오는 일이 이렇게 생깁니다. 정렬 순서가 화면에 드러나는 곳이라면 `localeCompare(b, 'ko')`나 `new Intl.Collator('ko')`처럼 언어를 항상 적어 두세요.

목록을 여러 번 정렬하거나 항목이 많다면 `Collator`를 한 번 만들어 재사용하는 편이 빠릅니다. Node.js 22에서 무작위 한글 문자열 20만 개를 정렬해 보니 `localeCompare(b, 'ko')`는 약 0.8초, 미리 만든 `collator.compare`는 약 0.35초, 인자 없는 `sort()`는 약 0.09초가 걸렸습니다. 정확한 값은 환경마다 다르지만, 비교할 때마다 규칙을 새로 준비하는 비용이 크다는 점은 같습니다.

## 자주 쓰는 옵션

- **`numeric: true`:** `파일2`가 `파일10`보다 앞에 오게 합니다. 버전 번호, 호실, 회차 정렬에 씁니다.
- **`caseFirst: 'upper'`:** 대소문자만 다른 값이 있을 때 대문자를 먼저 둡니다. 기본값으로는 `a`, `A`, `b`, `B` 순이고 이 옵션을 주면 `A`, `a`, `B`, `b` 순입니다.
- **`sensitivity: 'base'`:** `compare('Apple', 'apple')`이 0이 됩니다. 정렬보다는 대소문자를 무시하고 같은 값인지 볼 때 씁니다.
- **`ignorePunctuation: true`:** 공백과 문장 부호를 무시하고 비교합니다. `가 나`와 `가나`를 같은 위치에 두고 싶을 때 씁니다.

## 맥에서 온 파일명(NFD)도 정렬됩니다

맥에서 만든 한글 파일명은 `한`이 `ㅎ`, `ㅏ`, `ㄴ`으로 나뉜 NFD 형태로 들어오는 경우가 많습니다. 조합용 자모(U+1100~)는 완성형보다 코드 값이 작아서, 인자 없는 `sort()`로는 이런 파일명이 맨 앞으로 갑니다. `Intl.Collator`는 NFC와 NFD를 같은 글자로 보므로 순서가 맞게 나옵니다.

```js
const files = ['한글.txt'.normalize('NFD'), '가나.txt', '하나.txt'];

[...files].sort().map(f => f.normalize('NFC')); // ['한글.txt', '가나.txt', '하나.txt']
[...files].sort(collator.compare).map(f => f.normalize('NFC')); // ['가나.txt', '하나.txt', '한글.txt']
collator.compare('가', '가'.normalize('NFD')); // 0
'가' === '가'.normalize('NFD'); // false
```

마지막 두 줄처럼 `Collator`는 같다고 보지만 `===`는 다르다고 봅니다. 중복 제거나 `Map` 키처럼 정확한 일치가 필요한 곳에서는 비교 전에 `normalize('NFC')`로 맞춰야 합니다.

## 한글, 영문, 숫자 순서를 직접 정하기

`ko` 규칙은 숫자, 한글, 영문 순으로 놓습니다. 숫자로 시작하는 항목을 맨 뒤로 보내고 싶다면 그룹 번호를 먼저 비교하고, 같은 그룹 안에서만 `collator`로 비교합니다.

```js
const group = s => (/^[가-힣ㄱ-ㅎ]/.test(s) ? 0 : /^[A-Za-z]/.test(s) ? 1 : 2);
const byGroup = (a, b) => group(a) - group(b) || collator.compare(a, b);

[...names].sort(byGroup); // ['ㄱ', '강감찬', '김철수', '까치', '홍길동', 'alice', 'Bob', 'Zoe', '2호점', '10호점']
```

`group`의 정규식은 NFC 문자열을 기준으로 하므로, NFD가 섞일 수 있다면 정렬 전에 한 번 정규화해 두세요.

## 연락처처럼 초성으로 묶기

정렬한 목록을 ㄱ, ㄴ, ㄷ 머리글로 나눌 때는 첫 글자의 초성을 구합니다. 완성형 글자 코드에서 `0xAC00`을 빼고 588(중성 21 × 종성 28)로 나눈 몫이 초성 번호입니다. 쌍자음을 따로 묶을지는 서비스가 정할 문제인데, 아래 코드는 `까치`를 `ㄱ` 아래에 두도록 ㄲ, ㄸ, ㅃ, ㅆ, ㅉ을 기본 자음으로 합칩니다.

```js
const CHOSUNG = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const HEADER = ['ㄱ', 'ㄱ', 'ㄴ', 'ㄷ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅂ', 'ㅅ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

function headerOf(name) {
  const ch = name.normalize('NFC').charAt(0);
  const code = ch.charCodeAt(0);
  if (code >= 0xAC00 && code <= 0xD7A3) return HEADER[Math.floor((code - 0xAC00) / 588)];
  if (CHOSUNG.includes(ch)) return HEADER[CHOSUNG.indexOf(ch)]; // 자음만 입력된 항목
  if (/[A-Za-z]/.test(ch)) return ch.toUpperCase();
  return '#';
}

const sections = new Map();
for (const name of [...names].sort(byGroup)) {
  const key = headerOf(name);
  if (!sections.has(key)) sections.set(key, []);
  sections.get(key).push(name);
}
[...sections.keys()]; // ['ㄱ', 'ㅎ', 'A', 'B', 'Z', '#']
sections.get('ㄱ'); // ['ㄱ', '강감찬', '김철수', '까치']
```

정렬을 먼저 하고 묶기 때문에 `Map`에 들어간 순서가 곧 머리글 순서가 됩니다. 초성 계산 원리와 초성 검색은 한글 초성 검색 가이드에서 더 자세히 다룹니다.

## 서버 정렬과 맞추기

목록을 서버에서 `ORDER BY`로 받아 오고 화면에서 다시 정렬한다면, 두 곳의 규칙이 다를 때 순서가 바뀌어 보입니다. 페이지를 나눠 불러오는 목록이라면 다음 페이지 항목이 앞 페이지 사이에 끼어드는 문제도 생깁니다. 정렬은 한 곳에서 하고, 그 규칙을 알고 있는 것이 중요합니다.

**PostgreSQL**은 칼럼이나 `ORDER BY`에 정렬 규칙(collation)을 지정할 수 있습니다. `C` 규칙은 바이트 값 순서라서 인자 없는 `sort()`와 같은 결과를 냅니다. ICU를 포함해 빌드된 서버라면 `ko-x-icu` 같은 ICU 규칙을 쓸 수 있고, 이 규칙은 `Intl.Collator('ko')`와 같은 순서를 냅니다. 숫자 정렬까지 맞추려면 `numeric` 옵션에 해당하는 규칙을 따로 만듭니다.

```sql
SELECT collname FROM pg_collation WHERE collname LIKE 'ko%'; -- ko-x-icu, ko-KR-x-icu 등

SELECT name FROM stores ORDER BY name COLLATE "ko-x-icu";

CREATE COLLATION ko_numeric (provider = icu, locale = 'ko-u-kn-true');
SELECT name FROM stores ORDER BY name COLLATE ko_numeric;
```

PostgreSQL 16에서 이 글의 예제 목록을 정렬하면 `C`는 `sort()`와, `ko-x-icu`는 `Intl.Collator('ko')`와, `ko_numeric`은 `Intl.Collator('ko', { numeric: true })`와 같은 순서가 나왔습니다. 데이터베이스를 만들 때 정한 기본 규칙은 운영체제 로캘에 따라 달라지므로, 순서가 중요한 쿼리에는 `COLLATE`를 적어 두는 편이 안전합니다.

**MySQL** 8.0 문서에 나오는 언어별 utf8mb4 정렬 규칙 목록에는 한국어용이 없습니다. `utf8mb4_bin`은 코드 값 순서라서 완성형 한글끼리는 가나다순이 되고, 기본 규칙인 `utf8mb4_0900_ai_ci`는 언어 구분 없는 유니코드 기본 규칙에 대소문자를 구분하지 않는 비교입니다. 한글이 영문보다 먼저 와야 하거나 숫자 정렬이 필요하다면 데이터베이스에서 맞추기보다 애플리케이션에서 `Intl.Collator('ko')`로 정렬하는 쪽이 간단합니다.

## 바로 확인하기

목록 몇 줄을 빠르게 정렬해 보고 싶다면 목록 변환기의 정렬 옵션을 쓰면 됩니다. 소스를 보면 언어를 지정하지 않은 `localeCompare`로 정렬하므로, 브라우저 언어가 한국어면 한글이 영문보다 앞에 오고, `numeric` 옵션은 없어서 `10호점`이 `2호점`보다 앞에 옵니다. 정렬 결과가 이상하게 나오는 항목이 있다면 한글 자모 분리 도구로 자음만 있는 항목이나 조합용 자모가 섞였는지 보고, 유니코드 정규화 도구로 NFC로 맞춘 뒤 다시 정렬해 보세요.
