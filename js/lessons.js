/* 새 개념 설명과 명령어 목록 */
window.STORIES = [];
window.addStory = (s) => window.STORIES.push(s);

window.COMMANDS = [
  // [이름, 설명, 처음 나오는 단계]
  ['move', '앞으로 한 칸 가기', 1],
  ['turn_left', '제자리에서 왼쪽으로 돌기', 1],
  ['turn_right', '제자리에서 오른쪽으로 돌기', 1],
  ['take', '이 칸의 물건 하나 줍기', 1],
  ['put', '가진 물건 하나 내려놓기', 1],
  ['front_is_clear', '앞이 비어 있나요?', 2],
  ['left_is_clear', '왼쪽이 비어 있나요?', 2],
  ['right_is_clear', '오른쪽이 비어 있나요?', 2],
  ['object_here', '이 칸에 물건이 있나요?', 2],
  ['has_item', '물건을 가지고 있나요?', 2],
  ['at_goal', '도착점에 있나요?', 2],
  ['scan', '이 칸에 적힌 수 읽기', 3],
  ['report', '괄호 안의 수 보고하기', 3],
  ['say', '괄호 안의 말 하기', 1],
];

/* 명령의 틀: 배운 문제부터 목록에 나온다. ‘조건’, ‘수’, ‘값’은 바꿔 쓸 자리이고 «»는 넣은 뒤 골라 둘 곳
   [배울 내용, 단계, 넣는 방법(block: 새 줄, inline: 커서 자리), 설명, 파이썬, 자바스크립트, Swift] */
window.FORMS = [
  ['repeat', 2, 'block', '정해진 횟수만큼 반복하기', 'for i in range(«3»):', 'for (let i = 0; i < «3»; i++) {\n}', 'for i in 1...«3» {\n}'],
  ['if', 2, 'block', '만약 조건이 맞으면', 'if «조건»:', 'if («조건») {\n}', 'if «조건» {\n}'],
  ['ifelse', 2, 'block', '만약 맞으면, 아니라면', 'if «조건»:\nelse:', 'if («조건») {\n} else {\n}', 'if «조건» {\n} else {\n}'],
  ['elif', 4, 'block', '여러 경우로 나누기', 'if «조건»:\nelif 조건:\nelse:', 'if («조건») {\n} else if (조건) {\n} else {\n}', 'if «조건» {\n} else if 조건 {\n} else {\n}'],
  ['while', 2, 'block', '조건이 맞는 동안 반복하기', 'while «조건»:', 'while («조건») {\n}', 'while «조건» {\n}'],
  ['while', 2, 'inline', '조건을 반대로 뒤집기', 'not «조건»', '!«조건»', '!«조건»'],
  ['variable', 3, 'block', '변수 만들기. 이름을 지어 주세요', '«count» = 0', 'let «count» = 0;', 'var «count» = 0'],
  ['compare', 3, 'inline', '앞의 수가 더 큰가요?', '«수» > 수', '«수» > 수', '«수» > 수'],
  ['compare', 3, 'inline', '앞의 수가 더 작은가요?', '«수» < 수', '«수» < 수', '«수» < 수'],
  ['compare', 3, 'inline', '두 수가 같은가요?', '«수» == 수', '«수» === 수', '«수» == 수'],
  ['modulo', 4, 'inline', '2로 나눈 나머지가 0인가요?', '«수» % 2 == 0', '«수» % 2 === 0', '«수» % 2 == 0'],
  ['list', 4, 'block', '빈 리스트 만들기', '«box» = []', 'let «box» = [];', 'var «box»: [Int] = []'],
];

window.LESSONS = {
  sequence: { title: '순서대로 하기', text: '컴퓨터는 위에서 아래로 한 줄씩, 적힌 그대로 실행해요.',
    blocks: '‘동작’에서 블록을 꺼내 ‘시작하면’ 아래에 차례로 붙여요.',
    python: 'move()\nturn_left()\nmove()', javascript: 'move();\nturnLeft();\nmove();', swift: 'move()\nturnLeft()\nmove()' },
  function: { title: '함수 만들기', text: '여러 명령을 묶어 이름을 붙이면, 그 이름만 불러서 다시 쓸 수 있어요.',
    blocks: '‘내 블록’에서 함수 블록을 꺼내 이름을 짓고 안을 채워요. 그러면 ‘내 블록’에 부르는 블록이 생겨요.',
    python: 'def turn_around():\n    turn_left()\n    turn_left()\n\nturn_around()',
    javascript: 'function turnAround() {\n  turnLeft();\n  turnLeft();\n}\n\nturnAround();',
    swift: 'func turnAround() {\n    turnLeft()\n    turnLeft()\n}\n\nturnAround()' },
  repeat: { title: '정해진 횟수만큼 반복하기', text: '몇 번 할지 알 때 써요. 안쪽에 넣은 명령이 모두 되풀이돼요.',
    blocks: '‘제어’의 반복 블록으로 다른 블록을 감싸요.',
    python: 'for i in range(3):\n    move()', javascript: 'for (let i = 0; i < 3; i++) {\n  move();\n}', swift: 'for i in 1...3 {\n    move()\n}' },
  if: { title: '만약 ~라면', text: '조건이 맞을 때만 안쪽 명령을 실행해요.',
    blocks: '‘제어’의 만약 블록에 ‘감지’ 블록을 끼워요.',
    python: 'if front_is_clear():\n    move()', javascript: 'if (frontIsClear()) {\n  move();\n}', swift: 'if frontIsClear() {\n    move()\n}' },
  ifelse: { title: '아니라면', text: '조건이 맞을 때와 맞지 않을 때 할 일을 나눠요.',
    blocks: '‘제어’의 만약-아니라면 블록을 써요.',
    python: 'if object_here():\n    take()\nelse:\n    move()', javascript: 'if (objectHere()) {\n  take();\n} else {\n  move();\n}', swift: 'if objectHere() {\n    take()\n} else {\n    move()\n}' },
  while: { title: '~인 동안 반복하기', text: '몇 번 할지 모를 때 써요. 조건이 맞는 동안 계속하고, not(!)은 조건을 반대로 뒤집어요.',
    blocks: '‘제어’의 동안 반복 블록에 조건을 끼워요. ‘연산’에 조건을 뒤집는 블록이 있어요.',
    python: 'while front_is_clear():\n    move()\n\nwhile not has_item():\n    take()', javascript: 'while (frontIsClear()) {\n  move();\n}\n\nwhile (!hasItem()) {\n  take();\n}', swift: 'while frontIsClear() {\n    move()\n}\n\nwhile !hasItem() {\n    take()\n}' },
  variable: { title: '변수에 기억하기', text: '변수는 값을 담아 두는 이름표예요. 언제든 새 값으로 바꿀 수 있어요.',
    blocks: '‘변수’에서 변수를 만든 뒤, 정하기 블록과 바꾸기 블록을 써요.',
    python: 'steps = 0\nmove()\nsteps += 1\nreport(steps)', javascript: 'let steps = 0;\nmove();\nsteps += 1;\nreport(steps);', swift: 'var steps = 0\nmove()\nsteps += 1\nreport(steps)' },
  compare: { title: '수 비교하기', text: '크다(>), 작다(<), 같다(==)로 두 수를 비교해 조건으로 써요.',
    blocks: '‘연산’의 비교 블록에 수를 끼워 조건으로 써요.',
    python: 'big = 10\nif scan() > big:\n    big = scan()', javascript: 'let big = 10;\nif (scan() > big) {\n  big = scan();\n}', swift: 'var big = 10\nif scan() > big {\n    big = scan()\n}' },
  modulo: { title: '나머지 구하기', text: '%는 나눗셈의 나머지예요. 7 % 3은 1이에요.',
    blocks: '‘연산’의 나머지 블록을 써요.',
    python: 'if scan() % 3 == 0:\n    say("3의 배수")', javascript: 'if (scan() % 3 === 0) {\n  say("3의 배수");\n}', swift: 'if scan() % 3 == 0 {\n    say("3의 배수")\n}' },
  list: { title: '리스트에 담기', text: '리스트(배열)는 값을 순서대로 여러 개 담는 상자예요.',
    blocks: '‘리스트’에서 빈 리스트를 변수에 넣고, 마지막에 삽입하기 블록으로 담아요.',
    python: 'box = []\nbox.append(scan())\nfor n in reversed(box):\n    say(n)', javascript: 'let box = [];\nbox.push(scan());\nfor (let n of box.reverse()) {\n  say(n);\n}', swift: 'var box: [Int] = []\nbox.append(scan())\nfor n in box.reversed() {\n    say(n)\n}' },
  elif: { title: '여러 경우로 나누기', text: '위에서부터 차례로 확인하고, 처음으로 맞는 것 하나만 실행해요.',
    blocks: '만약 블록의 톱니바퀴를 눌러 ‘다른 경우’를 추가해요.',
    python: 'if object_here():\n    take()\nelif left_is_clear():\n    turn_left()\nelse:\n    move()', javascript: 'if (objectHere()) {\n  take();\n} else if (leftIsClear()) {\n  turnLeft();\n} else {\n  move();\n}', swift: 'if objectHere() {\n    take()\n} else if leftIsClear() {\n    turnLeft()\n} else {\n    move()\n}' },
  nested: { title: '큰 문제를 나누기', text: '한 줄을 해결하는 방법부터 만들고, 그것을 되풀이해 전체를 해결해요. 반복 안에 반복을 넣을 수 있어요.',
    blocks: '반복 블록 안에 다른 반복이나 함수 블록을 넣어요.',
    python: 'for i in range(2):\n    while front_is_clear():\n        move()\n    turn_left()', javascript: 'for (let i = 0; i < 2; i++) {\n  while (frontIsClear()) {\n    move();\n  }\n  turnLeft();\n}', swift: 'for i in 1...2 {\n    while frontIsClear() {\n        move()\n    }\n    turnLeft()\n}' },
};
