---
title: 한글 글자 수와 바이트 수가 다른 이유 (UTF-8, EUC-KR, DB 칼럼, 문자 메시지)
description: 같은 한글 문장이 JavaScript length, UTF-8, EUC-KR에서 왜 다른 길이로 나오는지 정리하고, 바이트 제한에 맞춰 글자를 깨지지 않게 자르는 코드, MySQL·Oracle·PostgreSQL 칼럼 길이 기준, 문자 메시지 90바이트 기준을 함께 짚습니다.
date: 2026-12-23
tools: ['/korean-byte-counter', '/text-statistics', '/unicode-normalizer']
---

## 같은 문장, 세 가지 길이

`안녕 hello`라는 짧은 문장의 길이를 물으면 답이 셋으로 나옵니다.

| 기준 | 값 | 어디서 쓰나요 |
| --- | --- | --- |
| 글자 수 | 8 | 화면, 자기소개서 글자 수 |
| UTF-8 바이트 | 12 | 웹, API, 최신 DB |
| EUC-KR 바이트 | 10 | 문자 메시지, 오래된 시스템 |

한글 음절은 UTF-8에서 3바이트, EUC-KR(CP949)에서 2바이트입니다. 영문과 숫자, 공백은 둘 다 1바이트입니다. 입력 제한, DB 칼럼, 외부 연동 사양에서 길이가 어떤 기준인지 확인하지 않으면 한글이 들어오는 순간 저장이 실패하거나 글자가 잘립니다.

## JavaScript의 length는 글자 수가 아닙니다

JavaScript 문자열의 `length`는 UTF-16 코드 단위 개수입니다. 한글 음절은 1이지만 대부분의 이모지는 2입니다.

```js
const utf8Bytes = text => new TextEncoder().encode(text).length;

'안녕 hello'.length; // 8
utf8Bytes('안녕 hello'); // 12

'좋아요👍'.length; // 5
[...'좋아요👍'].length; // 4 (코드 포인트 기준)
utf8Bytes('좋아요👍'); // 13
```

화면에서 한 글자로 보이는 단위로 세려면 `Intl.Segmenter`를 씁니다. 가족 이모지처럼 여러 코드 포인트를 이어 붙인 문자는 이 방법으로만 1자로 셀 수 있습니다.

```js
const graphemes = text =>
  [...new Intl.Segmenter('ko', { granularity: 'grapheme' }).segment(text)].length;

const family = '👨‍👩‍👧';
family.length; // 8
[...family].length; // 5
graphemes(family); // 1
utf8Bytes(family); // 18
```

사용자에게 보여 주는 글자 수 제한은 `Intl.Segmenter` 기준이 자연스럽고, 저장 공간이나 전송 크기 제한은 바이트 기준이어야 합니다. 두 제한을 한 함수로 처리하려다 보면 어느 한쪽이 틀어집니다.

## 바이트 제한으로 자를 때 글자가 깨지는 문제

UTF-8 바이트 배열을 그대로 잘라 버리면 한글 한 글자의 3바이트 중간이 끊깁니다.

```js
const bytes = new TextEncoder().encode('안녕하세요');
new TextDecoder().decode(bytes.slice(0, 10)); // '안녕하�'
```

10바이트에서 자르면 `세`의 첫 바이트만 남아 깨진 문자(U+FFFD)가 붙습니다. 이 값을 그대로 저장하면 DB에 따라 오류가 나거나 깨진 글자가 그대로 남습니다. 글자 단위로 돌면서 바이트를 더하다가 제한을 넘기 직전에 멈추면 안전합니다.

```js
const encoder = new TextEncoder();

function truncateUtf8(text, maxBytes) {
  let bytes = 0;
  let out = '';
  for (const ch of text) {
    const size = encoder.encode(ch).length;
    if (bytes + size > maxBytes) break;
    bytes += size;
    out += ch;
  }
  return out;
}

truncateUtf8('안녕하세요', 10); // '안녕하' (9바이트)
```

`for...of`는 코드 포인트 단위로 돌기 때문에 이모지 한 개를 반으로 나누지도 않습니다. 가족 이모지처럼 여러 코드 포인트로 된 문자까지 지키려면 같은 방식으로 `Intl.Segmenter`의 결과를 돌면 됩니다.

## DB 칼럼 길이는 무엇을 세나요

같은 `VARCHAR(10)`이라도 DB마다 세는 단위가 다릅니다.

- **MySQL (utf8mb4):** `VARCHAR(n)`의 n은 글자 수입니다. 한글 10자가 들어갑니다. 다만 InnoDB 인덱스 키는 바이트로 제한되므로(DYNAMIC 행 형식에서 3,072바이트), 글자당 최대 4바이트로 계산해 `VARCHAR(768)`을 넘는 칼럼은 전체를 인덱스로 걸 수 없습니다.
- **MySQL (utf8, utf8mb3):** 글자당 최대 3바이트만 지원해서 이모지 같은 4바이트 문자를 넣으면 `Incorrect string value` 오류가 납니다. 새 테이블은 utf8mb4로 만드는 것이 좋습니다.
- **Oracle:** `VARCHAR2(n)`은 기본 설정(`NLS_LENGTH_SEMANTICS=BYTE`)에서 바이트 수입니다. AL32UTF8 문자셋이면 `VARCHAR2(10)`에 한글은 3자까지만 들어갑니다. 글자 수로 정하려면 `VARCHAR2(10 CHAR)`처럼 단위를 명시합니다.
- **PostgreSQL:** `varchar(n)`의 n은 글자 수입니다.

외부 시스템과 연동할 때 사양서에 길이 20이라고만 적혀 있으면 글자인지 바이트인지, 바이트라면 어떤 인코딩인지 꼭 확인하세요. 한국 기관이나 오래된 시스템과의 연동에서는 EUC-KR 바이트 기준인 경우가 아직 있습니다.

## 문자 메시지 90바이트

국내 문자 발송 서비스는 보통 EUC-KR 바이트로 길이를 판정합니다. 단문(SMS)은 90바이트까지이고, 넘으면 장문(LMS)으로 바뀌어 요금이 달라집니다. 장문은 보통 2,000바이트까지입니다. 한글만 쓰면 SMS 한 건에 45자가 들어갑니다.

```js
const euckrBytes = text =>
  [...text].reduce((n, ch) => n + (ch.codePointAt(0) < 0x80 ? 1 : 2), 0);

euckrBytes('가'.repeat(45)); // 90 (SMS)
euckrBytes('가'.repeat(46)); // 92 (LMS)
```

위 함수는 ASCII는 1바이트, 그 밖의 문자는 2바이트로 세는 근사 규칙입니다. 이모지처럼 EUC-KR로 표현할 수 없는 문자는 발송 서비스가 다르게 처리할 수 있고, 줄바꿈을 CRLF(2바이트)로 세는 서비스도 있습니다. 90바이트와 2,000바이트 기준도 통신사와 발송 대행사마다 다를 수 있으니, 발송 전에 사용하는 서비스의 안내를 확인하세요.

## 맥에서 온 한글은 더 깁니다

맥의 파일명이나 일부 앱에서 복사한 한글은 자모가 분리된 NFD 형태일 수 있습니다. 이 경우 `한` 한 글자가 코드 포인트 3개가 되어 UTF-8로 9바이트를 차지합니다.

```js
const nfd = '한'.normalize('NFD');
nfd.length; // 3
utf8Bytes(nfd); // 9
```

같은 문장인데 어떤 사용자만 길이 제한에 걸린다면 이 경우를 의심해 보세요. 길이를 재거나 저장하기 전에 `normalize('NFC')`로 맞추면 됩니다.

## 한 번에 확인하기

코드를 짜기 전에 실제 문장으로 길이를 확인하고 싶다면 한글 글자수·바이트 계산기에 붙여 넣어 보세요. 글자 수(공백 포함·제외), UTF-8 바이트, EUC-KR 바이트, UTF-16 길이가 함께 나오고 SMS·LMS 판정도 보여 줍니다. 제한 값을 넣으면 기준에 맞게 자른 텍스트도 바로 복사할 수 있습니다. 자모가 분리된 텍스트가 섞였는지 의심되면 Unicode 정규화 도구로 NFC로 바꾼 뒤 다시 재 보세요.
