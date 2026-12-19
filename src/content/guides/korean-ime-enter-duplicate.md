---
title: 한글 입력 중 엔터가 두 번 처리되는 문제와 isComposing
description: 채팅창이나 검색창에서 한글을 입력하고 엔터를 누르면 메시지가 두 번 전송되거나 마지막 글자가 남는 이유를 IME 조합 이벤트로 설명하고, isComposing과 composition 이벤트로 고치는 방법을 정리합니다.
date: 2026-12-19
tools: ['/keycode-info', '/hangul-jamo-tool']
---

## 증상

채팅 입력창에 `안녕하세요`를 치고 엔터를 누르면 메시지가 두 번 전송됩니다. 두 번째 메시지는 마지막 글자 `요`만 담겨 있기도 합니다. 검색창에서는 엔터를 눌렀는데 마지막 글자가 빠진 채로 검색되기도 합니다. 영어로 입력하면 멀쩡하고 한글, 일본어, 중국어처럼 입력기(IME)를 거치는 언어에서만 생깁니다.

## 원인: 조합 중인 글자

한글은 자모를 하나씩 눌러 글자를 조합합니다. `요`를 입력하는 동안 입력기는 `ㅇ`, `요`처럼 아직 확정되지 않은 글자를 화면에 보여 줍니다. 이 상태를 조합(composition) 중이라고 합니다.

조합 중에 엔터를 누르면 브라우저는 두 가지 일을 처리합니다. 하나는 조합 중인 글자를 확정하는 일이고, 다른 하나는 엔터 키 자체를 처리하는 일입니다. `keydown` 핸들러에서 엔터를 받자마자 전송하면, 글자 확정 과정에서도 엔터 이벤트가 들어와 전송이 두 번 실행되거나, 아직 확정되지 않은 값을 읽어 마지막 글자가 빠집니다.

## 관련 이벤트

| 이벤트 | 언제 발생하나요 |
| --- | --- |
| `compositionstart` | 조합을 시작할 때 |
| `compositionupdate` | 조합 중인 글자가 바뀔 때 |
| `compositionend` | 글자가 확정될 때 |

조합 중에 발생한 `keydown` 이벤트는 `isComposing` 속성이 `true`입니다. 오래된 방식으로는 이때 `keyCode`가 229로 들어옵니다.

## 고치는 방법 1: isComposing 확인

가장 간단한 방법은 조합 중인 엔터를 무시하는 것입니다.

```js
input.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  if (e.isComposing || e.keyCode === 229) return;
  e.preventDefault();
  send(input.value);
});
```

React에서는 합성 이벤트에 `isComposing`이 없으므로 `nativeEvent`에서 읽습니다.

```jsx
<input
  onKeyDown={(e) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    e.preventDefault();
    send(e.currentTarget.value);
  }}
/>
```

Vue에서도 같은 원리로 `@keydown.enter` 핸들러 안에서 `event.isComposing`을 확인하면 됩니다.

## 고치는 방법 2: 조합 상태를 직접 기록

브라우저마다 이벤트 순서가 조금씩 다릅니다. macOS 사파리에서는 엔터로 글자를 확정할 때 `compositionend`가 먼저 오고 `keydown`의 `isComposing`이 `false`로 들어온다는 보고가 많습니다. 이런 환경까지 막으려면 조합 상태를 직접 기록하고, 확정 직후의 엔터를 한 번 건너뜁니다.

```js
let composing = false;
let justEnded = false;

input.addEventListener('compositionstart', () => { composing = true; });
input.addEventListener('compositionend', () => {
  composing = false;
  justEnded = true;
  setTimeout(() => { justEnded = false; }, 0);
});

input.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  if (composing || justEnded || e.isComposing || e.keyCode === 229) return;
  e.preventDefault();
  send(input.value);
});
```

`keyCode`는 오래된 속성이지만 IME 판별용으로는 아직 함께 확인하는 경우가 많습니다.

## 확인할 때 주의할 점

- 영어 입력 상태로만 테스트하면 이 문제가 보이지 않습니다. 한글 입력기를 켠 상태에서 마지막 글자를 조합 중일 때 엔터를 눌러 보세요.
- 윈도우 크롬, macOS 크롬, macOS 사파리, 모바일 키보드에서 결과가 다를 수 있습니다. 적어도 사용자가 많은 조합은 직접 확인하세요.
- `keyup`에서 전송하면 증상이 가려질 때가 있지만, 키를 누르고 있는 동안의 동작이 달라지고 다른 문제가 생길 수 있습니다. 조합 상태를 확인하는 방식이 더 분명합니다.

이벤트가 실제로 어떤 값으로 들어오는지 보려면 키코드 확인 도구에서 한글 입력 상태로 키를 눌러 `key`, `code`, `keyCode` 값을 비교해 보세요.
