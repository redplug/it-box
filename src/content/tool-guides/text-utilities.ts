import type { ToolGuide } from '../tool-guides';

const localProcessing = '입력은 현재 브라우저에서 처리됩니다. 결과를 붙여넣거나 공유하기 전에 원문과 비교하세요.';

export const textUtilityGuides: Record<string, ToolGuide> = {
  '/text-to-base32': {
    purpose: 'UTF-8 텍스트를 표준 Base32 문자열로 변환합니다.',
    steps: ['텍스트를 입력합니다.', '필요한 경우 등호 패딩을 포함해 결과를 복사합니다.'],
    example: 'foobar를 입력하면 MZXW6YTBOI======가 나옵니다.',
    limitations: '표준 Base32 알파벳 A–Z와 2–7을 사용합니다.',
    safety: 'Base32 문자열은 쉽게 원문으로 돌아갈 수 있습니다. 비밀 정보는 공유하지 마세요.',
  },
  '/base32-to-text': {
    purpose: '표준 Base32 문자열을 UTF-8 텍스트로 복원합니다.',
    steps: ['Base32 문자열을 입력합니다.', '오류가 나면 문자와 패딩, UTF-8 형식을 확인합니다.'],
    example: 'MZXW6YTBOI======를 입력하면 foobar가 나옵니다.',
    limitations: '대소문자, 공백과 패딩 생략을 허용합니다. 비표준 알파벳과 유효하지 않은 UTF-8은 거부합니다.',
    safety: '복원한 값에 비밀 정보가 포함돼 있는지 확인한 뒤 공유하세요.',
  },
  '/json-structure-summary': {
    purpose: 'JSON 안의 객체, 배열, 키, 값 유형 수와 최대 깊이를 확인합니다.',
    steps: ['유효한 JSON을 붙여넣습니다.', '결과에서 유형별 개수와 최대 깊이를 확인합니다.'],
    example: '{"a":[1,null]}은 객체 1개, 배열 1개, 키 1개, 숫자 1개, null 1개, 최대 깊이 2입니다.',
    limitations: '최상위 값의 깊이는 0입니다. 같은 객체 내 중복 키는 JSON 파싱 결과의 마지막 값을 기준으로 계산합니다.',
    safety: localProcessing,
  },
  '/line-numberer': {
    purpose: '코드 검토 메모나 목록에 줄 번호를 추가합니다.',
    steps: ['여러 줄의 텍스트를 붙여넣습니다.', '번호와 원문을 확인하고 결과를 복사합니다.'],
    example: '첫 줄이 Alpha라면 결과의 첫 줄은 1. Alpha입니다.',
    limitations: '빈 줄도 한 줄로 계산하며 결과의 줄바꿈을 LF로 통일합니다.',
    safety: localProcessing,
  },
  '/trailing-whitespace-remover': {
    purpose: '각 줄 끝에 남은 공백과 탭을 지웁니다.',
    steps: ['텍스트를 붙여넣습니다.', '들여쓰기와 줄바꿈이 유지됐는지 확인합니다.'],
    example: 'Alpha 뒤에 공백이 두 칸 있으면 Alpha만 남습니다.',
    limitations: '일반 공백과 탭을 제거합니다. Markdown 문장의 줄 끝 공백은 줄바꿈에 영향을 줄 수 있습니다.',
    safety: localProcessing,
  },
  '/grapheme-reverser': {
    purpose: '조합 문자나 이모지를 유지하면서 텍스트 순서를 뒤집습니다.',
    steps: ['뒤집을 텍스트를 입력합니다.', '문자 순서가 바뀐 결과를 복사합니다.'],
    example: 'A👩‍💻B는 B👩‍💻A가 됩니다.',
    limitations: '브라우저의 문자 경계 분할을 사용합니다. 오른쪽에서 왼쪽으로 쓰는 문자는 화면 순서와 실제 저장 순서가 다를 수 있습니다.',
    safety: localProcessing,
  },
  '/json-key-sorter': {
    purpose: '중첩된 JSON 객체의 키 순서를 정리해 비교하기 쉽게 만듭니다.',
    steps: ['유효한 JSON을 입력합니다.', '정리된 객체와 배열 순서를 확인합니다.'],
    example: '{"z":1,"a":2}를 입력하면 a 키가 z 키보다 먼저 나옵니다.',
    limitations: '일반 키는 사전식, 배열 인덱스 형식의 키는 숫자순으로 나옵니다. 큰 정수는 JavaScript 숫자 정밀도의 영향을 받습니다.',
    safety: localProcessing,
  },
  '/json-array-reverser': {
    purpose: 'JSON 배열에 들어 있는 요소의 순서를 뒤집습니다.',
    steps: ['최상위 값이 배열인 JSON을 입력합니다.', '맨 앞과 맨 뒤 요소를 확인합니다.'],
    example: '[1,2,3]을 입력하면 [3,2,1] 순서로 표시됩니다.',
    limitations: '최상위 배열만 뒤집습니다. 큰 정수는 JavaScript 숫자 정밀도의 영향을 받습니다.',
    safety: localProcessing,
  },
  '/morse-encoder': {
    purpose: '라틴 문자 A–Z와 숫자를 모스 부호로 변환합니다.',
    steps: ['라틴 문자 또는 숫자를 입력합니다.', '공백이 슬래시로 바뀐 결과를 복사합니다.'],
    example: 'SOS는 ... --- ...으로 변환됩니다.',
    limitations: '구두점과 대부분의 비라틴 문자에는 변환 오류를 표시합니다.',
    safety: localProcessing,
  },
  '/hex-to-text': {
    purpose: '16진수 바이트에서 UTF-8 텍스트를 복원합니다.',
    steps: ['16진수 바이트를 입력합니다. 바이트 사이에 공백을 넣어도 됩니다.', '오류가 나오면 자릿수와 UTF-8 바이트를 확인합니다.'],
    example: 'ed 95 9c는 한으로 변환됩니다.',
    limitations: 'UTF-8로 해석할 수 없는 바이트는 결과 대신 오류를 표시합니다.',
    safety: localProcessing,
  },
  '/text-to-hex': {
    purpose: '텍스트를 UTF-8 바이트 단위로 확인합니다.',
    steps: ['텍스트를 입력합니다.', '공백으로 구분된 두 자리 16진수 바이트를 복사합니다.'],
    example: '한은 ed 95 9c로 변환됩니다.',
    limitations: 'UTF-8 바이트를 표시하므로 화면에서 보이는 문자 하나가 여러 바이트가 될 수 있습니다.',
    safety: localProcessing,
  },
  '/rot13-converter': {
    purpose: '라틴 알파벳을 ROT13 방식으로 간단히 가립니다.',
    steps: ['변환할 텍스트를 입력합니다.', '원문으로 돌아가려면 결과를 다시 입력합니다.'],
    example: 'Hello는 Uryyb로 변환됩니다.',
    limitations: '라틴 알파벳 A–Z에만 적용하며 대소문자는 유지합니다.',
    safety: 'ROT13은 누구나 되돌릴 수 있습니다. 비밀 정보 보호에는 암호화 도구를 사용하세요.',
  },
  '/blank-line-remover': {
    purpose: '목록과 텍스트에서 빈 줄을 제거합니다.',
    steps: ['여러 줄의 텍스트를 붙여넣습니다.', '남은 줄의 내용과 순서를 확인합니다.'],
    example: 'Alpha와 Beta 사이에 공백만 있는 줄을 넣으면 두 줄만 남습니다.',
    limitations: '공백 문자만 있는 줄도 지우며 결과의 줄바꿈을 LF로 통일합니다.',
    safety: localProcessing,
  },
};
