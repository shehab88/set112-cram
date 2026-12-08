import { TraceProblem } from '../types';

export const TRACE_PROBLEMS: TraceProblem[] = [
  {
    id: 't-short-circuit',
    moduleId: 'operators',
    title: 'Short-Circuit || & && with Post-Increment',
    source: 'Midterm Q1 #3 & Sheet 3 Q10',
    difficulty: 'Killer Trap',
    highPriority: true,
    code: `int x = 10, y = 20;
if (x++ || y++) {
    y += 5;
} else if (x == 10) {
    x -= 5;
}
if (y == 20) {
    y = x;
}
if (x++ && y++) {
    x += 5;
}
cout << x << " " << y << endl;`,
    expectedOutput: '17 26',
    choices: ['17 26', '17 27', '12 26', '16 26'],
    hint: 'In (x++ || y++), once the left side is nonzero (true), does C++ evaluate y++?',
    trapTag: 'Short-Circuit Evaluation',
    explanation: 'In (x++ || y++), x++ evaluates to 10 (true) and increments x to 11. Because || short-circuits when the left operand is true, y++ is SKIPPED so y stays 20! Inside the if, y becomes 25. Next, y==20 is false. Finally, in (x++ && y++), both sides must run: x++ uses 11 (x->12), y++ uses 25 (y->26), both true, so x += 5 makes x = 17. Output: 17 26.',
    steps: [
      { line: 1, vars: { x: 10, y: 20 }, changed: ['x', 'y'], output: '', note: 'Initialize x = 10 and y = 20.' },
      { line: 2, vars: { x: 11, y: 20 }, changed: ['x'], condition: { expr: 'x++ (10 -> true) || y++ (SKIPPED!)', result: 'short-circuit' }, output: '', note: 'x++ returns 10 (truthy), then x becomes 11. Because || already knows the result is true, y++ NEVER executes (y stays 20)!' },
      { line: 3, vars: { x: 11, y: 25 }, changed: ['y'], output: '', note: 'First if body runs: y += 5 -> y = 25. The else-if branch is skipped.' },
      { line: 7, vars: { x: 11, y: 25 }, condition: { expr: 'y == 20  (25 == 20)', result: 'false' }, output: '', note: 'y is 25, so (y == 20) is false. Skip y = x.' },
      { line: 10, vars: { x: 12, y: 26 }, changed: ['x', 'y'], condition: { expr: 'x++ (11 -> true) && y++ (25 -> true)', result: 'true' }, output: '', note: 'For &&, left side is true so right side MUST evaluate! x increments 11->12 and y increments 25->26.' },
      { line: 11, vars: { x: 17, y: 26 }, changed: ['x'], output: '', note: 'Body executes: x += 5 -> x = 17.' },
      { line: 13, vars: { x: 17, y: 26 }, output: '17 26', note: 'Prints x and y separated by a space: 17 26.' },
    ],
  },
  {
    id: 't-pre-mult',
    moduleId: 'operators',
    title: 'Prefix Increment Before Multiplication',
    source: 'Midterm Q1 #2',
    difficulty: 'Exam Classic',
    highPriority: true,
    code: `int a;
a = 5;
if (++a * 5 <= 25) {
    cout << "Hello";
} else {
    cout << "Bye";
}`,
    expectedOutput: 'Bye',
    choices: ['Bye', 'Hello', 'HelloBye', 'Compile Error'],
    hint: 'Does ++a increment BEFORE or AFTER multiplying by 5?',
    trapTag: 'Prefix ++ Precedence',
    explanation: 'Prefix ++a increments a from 5 to 6 FIRST, then computes 6 * 5 = 30. Since 30 <= 25 is false, the else branch prints Bye. (With postfix a++, 5 * 5 <= 25 would have been true!)',
    steps: [
      { line: 2, vars: { a: 5 }, changed: ['a'], output: '', note: 'Assign a = 5.' },
      { line: 3, vars: { a: 6 }, changed: ['a'], condition: { expr: '++a * 5 <= 25  ->  6 * 5 = 30 <= 25', result: 'false' }, output: '', note: 'Prefix ++ increments a to 6 BEFORE multiplication. 30 <= 25 is false.' },
      { line: 6, vars: { a: 6 }, output: 'Bye', note: 'Else branch runs and prints Bye.' },
    ],
  },
  {
    id: 't-if-vs-elseif',
    moduleId: 'selection',
    title: 'if / else-if vs Two Independent if Statements',
    source: 'Midterm Q1 #1 & Sheet 3 Q9',
    difficulty: 'Exam Classic',
    highPriority: true,
    code: `int x = 2;
if (x >= 0)
    x++;
else if (x >= 1)
    x += 10;
cout << x;
x = 2;
if (x >= 0)
    x++;
if (x >= 1)
    x += 10;
cout << x;`,
    expectedOutput: '313',
    acceptedOutputs: ['313', '3 13', '3, 13'],
    choices: ['313', '1313', '33', '1213'],
    hint: 'Block 1 uses else if (exclusive); Block 2 uses two separate ifs (both can run!). Notice there is NO space between the two couts.',
    trapTag: 'if/else-if vs Sequential if',
    explanation: 'Block 1: x=2 >= 0 is true -> x becomes 3, else if is SKIPPED -> first cout prints 3. Block 2: x reset to 2; first if makes x=3; second if is independent (3 >= 1 is true!) -> x becomes 13 -> second cout prints 13. Combined output with no space: 313.',
    professorNote: 'Exam Note: In the Fall 2026 Midterm Model Answer image, the red box "13" sits next to Block 2 (showing final x = 13), while Block 1 printed 3 right before it. In C++ execution, both cout statements print -> 313.',
    steps: [
      { line: 1, vars: { x: 2 }, changed: ['x'], output: '', note: 'Start with x = 2.' },
      { line: 2, vars: { x: 2 }, condition: { expr: 'x >= 0 (2 >= 0)', result: 'true' }, output: '', note: 'First condition is true.' },
      { line: 3, vars: { x: 3 }, changed: ['x'], output: '', note: 'x++ makes x = 3. The else if (lines 4–5) is SKIPPED.' },
      { line: 6, vars: { x: 3 }, output: '3', note: 'First cout prints 3 (no space or newline).' },
      { line: 7, vars: { x: 2 }, changed: ['x'], output: '3', note: 'x is reset to 2.' },
      { line: 8, vars: { x: 2 }, condition: { expr: 'x >= 0 (2 >= 0)', result: 'true' }, output: '3', note: 'First independent if is true.' },
      { line: 9, vars: { x: 3 }, changed: ['x'], output: '3', note: 'x++ makes x = 3.' },
      { line: 10, vars: { x: 3 }, condition: { expr: 'x >= 1 (3 >= 1)', result: 'true' }, output: '3', note: 'NOT an else-if! This second if ALSO gets checked -> true.' },
      { line: 11, vars: { x: 13 }, changed: ['x'], output: '3', note: 'x += 10 makes x = 13.' },
      { line: 12, vars: { x: 13 }, output: '313', note: 'Second cout prints 13 immediately after 3 -> 313.' },
    ],
  },
  {
    id: 't-double-not',
    moduleId: 'operators',
    title: 'Double Negation !! on bool = 0',
    source: 'Midterm Q1 #4',
    difficulty: 'Killer Trap',
    code: `bool ok = 0;
if (!!(ok) && ok != !ok) {
    cout << "Yes";
} else {
    cout << "No";
}`,
    expectedOutput: 'No',
    choices: ['No', 'Yes', '0', '1'],
    hint: 'Compute !ok first, then negate it AGAIN for !!ok.',
    trapTag: 'Double Negation !!',
    explanation: 'ok is 0 (false). !ok is 1 (true). Therefore !!(ok) is !(1) = 0 (false)! Because the left operand of && is false, the whole condition short-circuits to false -> prints No.',
    professorNote: 'Heads-up: The Fall 2026 Midterm Model Answer PDF accidentally boxed "Yes" for this snippet, likely misreading !! as !. In standard C++, !!0 is strictly 0 (false), so real C++ ALWAYS prints No.',
    steps: [
      { line: 1, vars: { ok: false }, changed: ['ok'], output: '', note: 'bool ok = 0 -> ok is false (0).' },
      { line: 2, vars: { ok: false }, condition: { expr: '!ok = true -> !!(ok) = false  &&  (SKIPPED)', result: 'short-circuit' }, output: '', note: '!!(false) is false! Left side of && is false, so ok != !ok is short-circuited.' },
      { line: 5, vars: { ok: false }, output: 'No', note: 'Else branch runs -> prints No.' },
    ],
  },
  {
    id: 't-chained-rel',
    moduleId: 'operators',
    title: 'Chained Relational Operator Trap (4 > x > 2)',
    source: 'Programming Sheet 3 (p.4)',
    difficulty: 'Killer Trap',
    highPriority: true,
    code: `int x = 3;
if (4 > x > 2) {
    cout << "Well Done";
} else {
    cout << "Right choice";
}`,
    expectedOutput: 'Right choice',
    choices: ['Right choice', 'Well Done', 'Compile Error', 'Nothing'],
    hint: 'C++ does NOT read 4 > x > 2 like algebra! Evaluate left-to-right: (4 > x) produces 1 or 0, then compare THAT to 2.',
    trapTag: 'Chained Comparison Trap',
    explanation: 'Relational operators associate left-to-right: (4 > 3) evaluates to true (integer 1). Then C++ evaluates (1 > 2), which is FALSE (0)! So it prints "Right choice". To test a range properly, write (4 > x && x > 2).',
    steps: [
      { line: 1, vars: { x: 3 }, changed: ['x'], output: '', note: 'x = 3.' },
      { line: 2, vars: { x: 3 }, condition: { expr: '(4 > 3) -> 1,  then (1 > 2) -> false!', result: 'false' }, output: '', note: '4 > 3 gives 1 (true), NOT x! Then 1 > 2 is false.' },
      { line: 5, vars: { x: 3 }, output: 'Right choice', note: 'Else branch runs -> prints Right choice.' },
    ],
  },
  {
    id: 't-switch-fallthrough',
    moduleId: 'selection',
    title: 'switch Fall-Through Without Any break',
    source: 'Programming Sheet 3 (p.4)',
    difficulty: 'Exam Classic',
    highPriority: true,
    code: `int a = 1;
switch (a) {
    case 1:
        cout << "One";
    case 2:
        cout << "Two";
    case 3:
        cout << "Three";
    default:
        cout << "Default";
}`,
    expectedOutput: 'OneTwoThreeDefault',
    choices: ['OneTwoThreeDefault', 'One', 'OneDefault', 'One Two Three Default'],
    hint: 'There are ZERO break statements anywhere in this switch!',
    trapTag: 'Missing break Fall-Through',
    explanation: 'a == 1 jumps to case 1 and prints "One". Because there is no break;, execution falls straight through case 2, case 3, AND default, printing OneTwoThreeDefault with no spaces.',
    steps: [
      { line: 1, vars: { a: 1 }, changed: ['a'], output: '', note: 'a = 1.' },
      { line: 3, vars: { a: 1 }, condition: { expr: 'switch(1) matches case 1', result: 'true' }, output: '', note: 'Jumps directly to case 1.' },
      { line: 4, vars: { a: 1 }, output: 'One', note: 'Prints "One". No break -> falls into case 2!' },
      { line: 6, vars: { a: 1 }, output: 'OneTwo', note: 'Prints "Two". No break -> falls into case 3!' },
      { line: 8, vars: { a: 1 }, output: 'OneTwoThree', note: 'Prints "Three". No break -> falls into default!' },
      { line: 10, vars: { a: 1 }, output: 'OneTwoThreeDefault', note: 'Prints "Default", then reaches closing }.' },
    ],
  },
  {
    id: 't-switch-default-fall',
    moduleId: 'selection',
    title: 'switch Falling From Matched Case Into default',
    source: 'Programming Sheet 3 Q8',
    difficulty: 'Killer Trap',
    code: `int x = 3, y = 3;
switch (x + 3) {
    case 6:
        y = 1;
    default:
        y += 1;
}
cout << y;`,
    expectedOutput: '2',
    choices: ['2', '1', '4', '3'],
    hint: 'x + 3 is 6, which matches case 6. Does case 6 have a break before default?',
    trapTag: 'Fall-Through Into default',
    explanation: 'x + 3 evaluates to 6, matching case 6 -> sets y = 1. Because there is NO break; after y = 1;, execution falls into default: and executes y += 1 -> y becomes 2!',
    steps: [
      { line: 1, vars: { x: 3, y: 3 }, changed: ['x', 'y'], output: '', note: 'Initialize x = 3, y = 3.' },
      { line: 2, vars: { x: 3, y: 3 }, condition: { expr: 'x + 3 = 6 -> matches case 6', result: 'true' }, output: '', note: 'Enters case 6.' },
      { line: 4, vars: { x: 3, y: 1 }, changed: ['y'], output: '', note: 'Sets y = 1. NO break -> falls straight into default!' },
      { line: 6, vars: { x: 3, y: 2 }, changed: ['y'], output: '', note: 'default executes y += 1 -> y becomes 2.' },
      { line: 8, vars: { x: 3, y: 2 }, output: '2', note: 'Prints 2.' },
    ],
  },
  {
    id: 't-post-pre-assign',
    moduleId: 'operators',
    title: 'Post-Increment & Pre-Increment Chain',
    source: 'Programming Sheet 3 (p.5)',
    difficulty: 'Exam Classic',
    code: `int x = 5, y = 5;
x = y++;
y = ++x;
x *= y;
cout << x << " " << y;`,
    expectedOutput: '36 6',
    choices: ['36 6', '30 6', '42 7', '25 6'],
    hint: 'Trace x = y++ carefully: x gets the OLD value of y (5), while y becomes 6.',
    trapTag: 'Post vs Pre Assignment',
    explanation: 'Line 2: x gets OLD y (5), then y becomes 6. Line 3: ++x increments x from 5 to 6 FIRST, then assigns 6 to y. Line 4: x *= y computes 6 * 6 = 36. Output: 36 6.',
    steps: [
      { line: 1, vars: { x: 5, y: 5 }, changed: ['x', 'y'], output: '', note: 'x = 5, y = 5.' },
      { line: 2, vars: { x: 5, y: 6 }, changed: ['y'], output: '', note: 'x = y++: x receives old y (5), then y increments to 6.' },
      { line: 3, vars: { x: 6, y: 6 }, changed: ['x'], output: '', note: 'y = ++x: x increments 5->6 FIRST, then y gets 6.' },
      { line: 4, vars: { x: 36, y: 6 }, changed: ['x'], output: '', note: 'x *= y -> x = 6 * 6 = 36.' },
      { line: 5, vars: { x: 36, y: 6 }, output: '36 6', note: 'Prints 36 6.' },
    ],
  },
  {
    id: 't-char-inc',
    moduleId: 'basics',
    title: 'Incrementing a char Variable',
    source: 'Programming Sheet 3 (p.6)',
    difficulty: 'Core',
    code: `char ch = 'A';
cout << ++ch;`,
    expectedOutput: 'B',
    choices: ['B', 'A', '66', '65'],
    hint: 'char stores an ASCII code, and cout prints a char variable as a character, not an integer.',
    trapTag: 'ASCII char Arithmetic',
    explanation: "'A' has ASCII value 65. Prefix ++ch increments it to 66 ('B') before passing to cout. Since ch is still of type char, cout prints the character B (not 66).",
    steps: [
      { line: 1, vars: { ch: "'A' (65)" }, changed: ['ch'], output: '', note: "ch initialized to 'A' (ASCII 65)." },
      { line: 2, vars: { ch: "'B' (66)" }, changed: ['ch'], output: 'B', note: "++ch increments ASCII 65->66 ('B') and prints B." },
    ],
  },
  {
    id: 't-logic-prec',
    moduleId: 'operators',
    title: 'Precedence of !, !=, ==, &&, and ||',
    source: 'Programming Sheet 3 (p.6)',
    difficulty: 'Killer Trap',
    code: `int x = 0;
if (!x != 0 && x == 1 || !x) {
    cout << "Yes";
} else {
    cout << "No";
}`,
    expectedOutput: 'Yes',
    choices: ['Yes', 'No', '1', '0'],
    hint: '&& binds tighter than ||! Group it as: ((!x != 0) && (x == 1)) || (!x).',
    trapTag: '&& Before || Precedence',
    explanation: '!x is !0 = 1. Left of || is ((1 != 0) && (0 == 1)) = (true && false) = false. Right of || is !x = 1 (true). Finally: false || true = true -> prints Yes!',
    steps: [
      { line: 1, vars: { x: 0 }, changed: ['x'], output: '', note: 'x = 0.' },
      { line: 2, vars: { x: 0 }, condition: { expr: '((!0 != 0) && (0 == 1)) || (!0)  ->  (true && false) || true  ->  true', result: 'true' }, output: '', note: '&& has higher precedence than ||, so the left part becomes false, then || (!0) makes the whole expression true!' },
      { line: 3, vars: { x: 0 }, output: 'Yes', note: 'Prints Yes.' },
    ],
  },
  {
    id: 't-nested-sc-tricky',
    moduleId: 'operators',
    title: 'Ultimate Boss Trap: Negated Short-Circuit + else if',
    source: 'Programming Sheet 3 (p.7)',
    difficulty: 'Killer Trap',
    highPriority: true,
    code: `int x = 0, y = 0;
if (!(x++ == 0 || ++y == 0)) {
    x++;
} else if (++x == y++) {
    y++;
}
if (x > y)
    y = x++;
cout << x << " " << y;`,
    expectedOutput: '3 2',
    choices: ['3 2', '2 2', '2 1', '3 3'],
    hint: 'Trace line 2 VERY carefully: x++ == 0 is TRUE (x->1), so ++y is SKIPPED, then ! flips true to false!',
    trapTag: 'Negated Short-Circuit + Post/Pre',
    explanation: 'Line 2: x++ == 0 compares 0 == 0 (true) and sets x=1. || short-circuits so ++y does NOT run (y stays 0). Then !(true) is FALSE -> goes to else if! Line 4: ++x makes x=2; y++ returns 0 (then y=1); 2 == 0 is FALSE! Line 7: x > y (2 > 1) is TRUE -> y = x++ assigns y=2, then x increments to 3. Output: 3 2!',
    steps: [
      { line: 1, vars: { x: 0, y: 0 }, changed: ['x', 'y'], output: '', note: 'Start: x = 0, y = 0.' },
      { line: 2, vars: { x: 1, y: 0 }, changed: ['x'], condition: { expr: 'x++==0 is true (x->1), ++y SKIPPED -> !(true) = false', result: 'short-circuit' }, output: '', note: 'Inside !( ... ), x++ == 0 is true so ++y is SKIPPED! Then ! turns true into false -> jump to else if.' },
      { line: 4, vars: { x: 2, y: 1 }, changed: ['x', 'y'], condition: { expr: '++x (2) == y++ (0, y->1)  ->  false', result: 'false' }, output: '', note: '++x increments x to 2. y++ uses 0 then increments y to 1. 2 == 0 is false, so skip y++ inside else-if.' },
      { line: 7, vars: { x: 2, y: 1 }, condition: { expr: 'x > y  (2 > 1)', result: 'true' }, output: '', note: '2 > 1 is true!' },
      { line: 8, vars: { x: 3, y: 2 }, changed: ['x', 'y'], output: '', note: 'y = x++ assigns old x (2) to y, then increments x to 3.' },
      { line: 9, vars: { x: 3, y: 2 }, output: '3 2', note: 'Prints 3 2!' },
    ],
  },
  {
    id: 't-mx-mn-bug',
    moduleId: 'selection',
    title: 'The else-if Min/Max Logic Bug',
    source: 'Programming Sheet 3 (p.7)',
    difficulty: 'Exam Classic',
    code: `int x = 1, y = 2, mx = 0, mn = 100;
if (x > mx)
    mx = x;
else if (x < mn)
    mn = x;
if (y > mx)
    mx = y;
else if (y < mn)
    mn = y;
cout << mx << " " << mn;`,
    expectedOutput: '2 100',
    choices: ['2 100', '2 1', '1 2', '2 2'],
    hint: 'Because else if is used, if x > mx is true, does x < mn ever get checked?',
    trapTag: 'else-if Skips Independent Check',
    explanation: 'x=1 > mx(0) is true -> mx=1, so else if (x < mn) is SKIPPED (mn stays 100!). Next, y=2 > mx(1) is true -> mx=2, so else if (y < mn) is ALSO skipped (mn stays 100!). Output: 2 100.',
    steps: [
      { line: 1, vars: { x: 1, y: 2, mx: 0, mn: 100 }, changed: ['x', 'y', 'mx', 'mn'], output: '', note: 'Initialize variables.' },
      { line: 2, vars: { x: 1, y: 2, mx: 0, mn: 100 }, condition: { expr: 'x > mx (1 > 0)', result: 'true' }, output: '', note: 'True! Will skip lines 4–5.' },
      { line: 3, vars: { x: 1, y: 2, mx: 1, mn: 100 }, changed: ['mx'], output: '', note: 'mx becomes 1. mn is NEVER updated because of else if!' },
      { line: 6, vars: { x: 1, y: 2, mx: 1, mn: 100 }, condition: { expr: 'y > mx (2 > 1)', result: 'true' }, output: '', note: 'True! Will skip lines 8–9.' },
      { line: 7, vars: { x: 1, y: 2, mx: 2, mn: 100 }, changed: ['mx'], output: '', note: 'mx becomes 2. mn remains 100!' },
      { line: 10, vars: { x: 1, y: 2, mx: 2, mn: 100 }, output: '2 100', note: 'Prints 2 100.' },
    ],
  },
  {
    id: 't-for-post-vs-pre',
    moduleId: 'loops',
    title: 'i++ < 5 vs ++j < 5 Inside for-Loop Condition',
    source: 'Lec 08 (p.14)',
    difficulty: 'Killer Trap',
    highPriority: true,
    code: `for (int i = 0; i++ < 5; )
    cout << i;
cout << "|";
for (int j = 0; ++j < 5; )
    cout << j;`,
    expectedOutput: '12345|1234',
    choices: ['12345|1234', '01234|1234', '12345|12345', '01234|01234'],
    hint: 'In i++ < 5, when i is 4: compare 4 < 5 (true), THEN i becomes 5 BEFORE cout runs! What happens in ++j < 5 when j is 4?',
    trapTag: 'Increment Inside Loop Condition',
    explanation: 'Loop 1 (i++ < 5): tests old i (0,1,2,3,4 are < 5) and increments BEFORE entering body -> prints 1, 2, 3, 4, 5! Loop 2 (++j < 5): increments FIRST (1,2,3,4 are < 5; 5 < 5 is false) -> prints only 1, 2, 3, 4! Output: 12345|1234.',
    steps: [
      { line: 1, vars: { i: 1 }, changed: ['i'], condition: { expr: '0 < 5 (true), i->1', result: 'true' }, output: '', note: 'i starts 0, tests 0 < 5 (true), increments to 1.' },
      { line: 2, vars: { i: 1 }, output: '1', note: 'Prints 1. Continues similarly for 1<5->2, 2<5->3, 3<5->4.' },
      { line: 1, vars: { i: 5 }, changed: ['i'], condition: { expr: '4 < 5 (true), i->5', result: 'true' }, output: '1234', note: 'When i=4: 4 < 5 is TRUE, then i++ makes i = 5!' },
      { line: 2, vars: { i: 5 }, output: '12345', note: 'Prints 5! Next check: 5 < 5 is false (i becomes 6), loop ends.' },
      { line: 3, vars: {}, output: '12345|', note: 'Prints separator "|".' },
      { line: 4, vars: { j: 1 }, changed: ['j'], condition: { expr: '++j -> 1 < 5 (true)', result: 'true' }, output: '12345|', note: 'j starts 0, ++j makes j=1, tests 1 < 5 (true). Prints 1, 2, 3, 4.' },
      { line: 4, vars: { j: 5 }, changed: ['j'], condition: { expr: '++j -> 5 < 5 (FALSE)', result: 'false' }, output: '12345|1234', note: 'When j=4, ++j makes j=5 FIRST -> 5 < 5 is FALSE! So 5 is NOT printed.' },
    ],
  },
  {
    id: 't-for-semicolon',
    moduleId: 'loops',
    title: 'Stray Semicolon After for (...) Header',
    source: 'Lec 08 (p.7 & p.16)',
    difficulty: 'Killer Trap',
    highPriority: true,
    code: `int i;
for (i = 1; i <= 5; i++);
    cout << i << " *";`,
    expectedOutput: '6 *',
    choices: ['6 *', '1 *2 *3 *4 *5 *', '5 *', 'Nothing'],
    hint: 'Look closely at the end of line 2! That semicolon is the ENTIRE body of the for loop.',
    trapTag: 'Empty Loop Body (;)',
    explanation: 'The semicolon at the end of for (i = 1; i <= 5; i++); makes the loop body EMPTY. The loop silently runs for i=1,2,3,4,5 and stops when i reaches 6. Then cout runs ONCE after the loop -> prints "6 *".',
    steps: [
      { line: 2, vars: { i: 1 }, changed: ['i'], condition: { expr: 'i=1..5: empty body ; runs 5 times', result: 'info' }, output: '', note: 'The semicolon terminates the for statement — cout is NOT inside the loop!' },
      { line: 2, vars: { i: 6 }, changed: ['i'], condition: { expr: 'i <= 5 (6 <= 5) -> false, loop exits', result: 'false' }, output: '', note: 'After i=5 increments to 6, condition fails and loop exits with i = 6.' },
      { line: 3, vars: { i: 6 }, output: '6 *', note: 'cout executes ONCE with i = 6 -> prints 6 *.' },
    ],
  },
  {
    id: 't-break-continue',
    moduleId: 'loops',
    title: 'break vs continue Inside a for Loop',
    source: 'Lec 08 (p.22 & p.24)',
    difficulty: 'Exam Classic',
    highPriority: true,
    code: `int x;
for (x = 1; x <= 7; x++) {
    if (x == 3)
        continue;
    if (x == 6)
        break;
    cout << x << " ";
}
cout << "|end=" << x;`,
    expectedOutput: '1 2 4 5 |end=6',
    acceptedOutputs: ['1 2 4 5 |end=6', '1 2 4 5|end=6'],
    choices: ['1 2 4 5 |end=6', '1 2 4 5 |end=7', '1 2 3 4 5 |end=6', '1 2 |end=3'],
    hint: 'continue skips ONLY iteration 3 (and still runs x++). break exits immediately when x is 6 (does NOT run x++ again!).',
    trapTag: 'break vs continue',
    explanation: 'x=1 prints 1, x=2 prints 2. x=3 hits continue -> skips cout, runs x++ (x=4). x=4 prints 4, x=5 prints 5. x=6 hits break -> exits loop immediately while x is still 6! Final line prints |end=6.',
    steps: [
      { line: 7, vars: { x: 2 }, changed: ['x'], output: '1 2 ', note: 'x=1 and x=2 pass both ifs and print "1 2 ".' },
      { line: 4, vars: { x: 3 }, changed: ['x'], condition: { expr: 'x == 3 -> continue (skip cout, go to x++)', result: 'true' }, output: '1 2 ', note: 'continue skips line 7 for x=3, then x++ runs (x becomes 4).' },
      { line: 7, vars: { x: 5 }, changed: ['x'], output: '1 2 4 5 ', note: 'x=4 and x=5 print "4 5 ".' },
      { line: 6, vars: { x: 6 }, changed: ['x'], condition: { expr: 'x == 6 -> break (EXIT loop immediately)', result: 'true' }, output: '1 2 4 5 ', note: 'break jumps straight to line 9 — x++ does NOT run, so x stays 6!' },
      { line: 9, vars: { x: 6 }, output: '1 2 4 5 |end=6', note: 'Prints "|end=6".' },
    ],
  },
  {
    id: 't-nested-count',
    moduleId: 'loops',
    title: 'Nested Loop Execution Count & Last Value',
    source: 'Sheet 3 (Loops) Q1',
    difficulty: 'Exam Classic',
    highPriority: true,
    code: `int c1 = 0, c2 = 0, last = 0;
for (int i = 0; i < 10; ++i) {
    for (int j = 0; j < i; j++) {
        last = i * j;
        c1++;
    }
    c2++;
}
cout << c1 << " " << c2 << " " << last;`,
    expectedOutput: '45 10 72',
    choices: ['45 10 72', '55 10 81', '45 9 72', '100 10 81'],
    hint: 'Inner loop runs j = 0 .. i-1 (i times per outer step). Sum 0 + 1 + 2 + ... + 9 = ?',
    trapTag: 'Triangular Nested Loop Count',
    explanation: 'Outer loop runs for i = 0..9 -> c2 = 10 times. For each i, inner loop runs i times: 0 + 1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 + 9 = 45 times (c1 = 45). Last iteration has i = 9 and j = 8 -> last = 9 * 8 = 72! (Exact answer to Sheet 3 Q1 a, b, c!)',
    steps: [
      { line: 2, vars: { i: 0, c1: 0, c2: 1, last: 0 }, changed: ['c2'], condition: { expr: 'i=0: j<0 is false -> 0 inner runs', result: 'false' }, output: '', note: 'When i = 0, inner loop runs 0 times; outer statement (c2) runs once.' },
      { line: 4, vars: { i: 1, j: 0, c1: 1, c2: 2, last: 0 }, changed: ['i', 'c1', 'c2'], output: '', note: 'i=1: j=0 (1 run), last=1*0=0, c1=1.' },
      { line: 4, vars: { i: 2, j: 1, c1: 3, c2: 3, last: 2 }, changed: ['i', 'j', 'c1', 'c2', 'last'], output: '', note: 'i=2: j=0,1 (2 runs), total c1 = 0+1+2 = 3.' },
      { line: 4, vars: { i: 9, j: 8, c1: 45, c2: 10, last: 72 }, changed: ['i', 'j', 'c1', 'c2', 'last'], output: '', note: 'Continuing to i=9: c1 = 0+1+...+9 = 45; c2 = 10; final pair (i=9, j=8) -> last = 72.' },
      { line: 9, vars: { c1: 45, c2: 10, last: 72 }, output: '45 10 72', note: 'Outputs 45 10 72.' },
    ],
  },
  {
    id: 't-dowhile-reverse',
    moduleId: 'loops',
    title: 'do-while Digit Reversal (% 10 and /= 10)',
    source: 'Sheet 3 (Loops) Q5 & Lec 09 (p.33)',
    difficulty: 'Exam Classic',
    highPriority: true,
    code: `long num = 6543;
do {
    cout << (num % 10);
    num /= 10;
} while (num != 0);`,
    expectedOutput: '3456',
    choices: ['3456', '6543', '345', '34560'],
    hint: 'num % 10 extracts the LAST digit; num /= 10 chops off the last digit.',
    trapTag: 'Digit Extraction Pattern',
    explanation: 'Each iteration prints num % 10 (last digit) and divides num by 10 (integer division drops the last digit): 6543 -> prints 3 (654) -> prints 4 (65) -> prints 5 (6) -> prints 6 (0) -> stops! Output: 3456.',
    steps: [
      { line: 1, vars: { num: 6543 }, changed: ['num'], output: '', note: 'num = 6543.' },
      { line: 3, vars: { num: 654 }, changed: ['num'], output: '3', note: '6543 % 10 = 3 printed; 6543 / 10 = 654 (!= 0 -> continue).' },
      { line: 3, vars: { num: 65 }, changed: ['num'], output: '34', note: '654 % 10 = 4 printed; 654 / 10 = 65 (!= 0 -> continue).' },
      { line: 3, vars: { num: 6 }, changed: ['num'], output: '345', note: '65 % 10 = 5 printed; 65 / 10 = 6 (!= 0 -> continue).' },
      { line: 5, vars: { num: 0 }, changed: ['num'], condition: { expr: 'num != 0 (0 != 0) -> false', result: 'false' }, output: '3456', note: '6 % 10 = 6 printed; 6 / 10 = 0 -> loop terminates!' },
    ],
  },
  {
    id: 't-for-comma',
    moduleId: 'loops',
    title: 'Multi-Variable for Loop with Comma Operator',
    source: 'Lec 08 (p.12)',
    difficulty: 'Core',
    code: `for (int i = 0, j = 0; j + i <= 10; j++, i++)
    cout << j + i << " ";`,
    expectedOutput: '0 2 4 6 8 10',
    acceptedOutputs: ['0 2 4 6 8 10', '0 2 4 6 8 10 '],
    choices: ['0 2 4 6 8 10', '0 1 2 3 4 5', '2 4 6 8 10', '0 2 4 6 8'],
    hint: 'Both i and j increase by 1 every iteration, so j + i increases by 2 each step.',
    trapTag: 'Comma-Separated Loop Control',
    explanation: 'i and j both start at 0 and increment together (0,0 -> 1,1 -> 2,2 -> 3,3 -> 4,4 -> 5,5). So j + i takes values 0, 2, 4, 6, 8, 10 (then 6+6=12 > 10 stops).',
    steps: [
      { line: 2, vars: { i: 0, j: 0, 'j+i': 0 }, changed: ['i', 'j'], output: '0 ', note: '0 + 0 = 0 <= 10 -> prints 0.' },
      { line: 2, vars: { i: 1, j: 1, 'j+i': 2 }, changed: ['i', 'j', 'j+i'], output: '0 2 ', note: '1 + 1 = 2 <= 10 -> prints 2.' },
      { line: 2, vars: { i: 3, j: 3, 'j+i': 6 }, changed: ['i', 'j', 'j+i'], output: '0 2 4 6 ', note: 'After 2+2=4 and 3+3=6.' },
      { line: 2, vars: { i: 5, j: 5, 'j+i': 10 }, changed: ['i', 'j', 'j+i'], output: '0 2 4 6 8 10 ', note: '5 + 5 = 10 <= 10 -> prints 10. Next 6 + 6 = 12 > 10 exits.' },
    ],
  },
  {
    id: 't-arr-subscripts',
    moduleId: 'arrays1d',
    title: 'Array Subscript Expression Traps',
    source: 'Sheet 4 (Arrays) Q2',
    difficulty: 'Exam Classic',
    highPriority: true,
    code: `double X[8] = {10.0, 15.0, 6.0, 5.0, 20.0, 0.0, 1.5, 2.5};
int i = 3;
cout << X[i] + 1 << " " << X[i + 1] << " "
     << X[i / 2] << " " << X[i] / 2 << " "
     << X[i * 2] << " " << X[(int)X[i]];`,
    expectedOutput: '6 20 15 2.5 1.5 0',
    choices: ['6 20 15 2.5 1.5 0', '6 20 15 2 1.5 0', '20 6 15 2.5 1.5 5', '6 20 7.5 2.5 1.5 0'],
    hint: 'i = 3 is int, so i / 2 is integer division = 1! Meanwhile X[3] is double 5.0, so X[3] / 2 is 2.5!',
    trapTag: 'Inside vs Outside [ ] Arithmetic',
    explanation: 'X[3]+1 = 5.0+1 = 6 | X[4] = 20 | X[3/2] = X[1] = 15 (int division inside brackets!) | X[3]/2 = 5.0/2 = 2.5 | X[6] = 1.5 | X[X[3]] = X[5] = 0.',
    steps: [
      { line: 2, vars: { i: 3 }, changed: ['i'], arrayState: { name: 'X', values: [10, 15, 6, 5, 20, 0, 1.5, 2.5], readIdx: 3 }, output: '', note: 'i = 3, so X[i] = X[3] = 5.0.' },
      { line: 3, vars: { 'X[i]+1': 6, 'X[i+1]': 20 }, changed: ['X[i]+1', 'X[i+1]'], arrayState: { name: 'X', values: [10, 15, 6, 5, 20, 0, 1.5, 2.5], readIdx: 4 }, output: '6 20 ', note: 'X[3]+1 = 6; X[4] = 20.' },
      { line: 4, vars: { 'X[i/2]': 15, 'X[i]/2': 2.5 }, changed: ['X[i/2]', 'X[i]/2'], arrayState: { name: 'X', values: [10, 15, 6, 5, 20, 0, 1.5, 2.5], readIdx: 1 }, output: '6 20 15 2.5 ', note: 'TRAP: i/2 = 3/2 = 1 -> X[1] = 15. X[3]/2 = 5.0/2 = 2.5!' },
      { line: 5, vars: { 'X[i*2]': 1.5, 'X[X[i]]': 0 }, changed: ['X[i*2]', 'X[X[i]]'], arrayState: { name: 'X', values: [10, 15, 6, 5, 20, 0, 1.5, 2.5], readIdx: 5 }, output: '6 20 15 2.5 1.5 0', note: 'X[6] = 1.5; X[5] = 0.' },
    ],
  },
  {
    id: 't-arr-shift-fwd',
    moduleId: 'arrays1d',
    title: 'Array Forward Shift Loop (Sheet 4 Q3a)',
    source: 'Sheet 4 (Arrays) Q3a',
    difficulty: 'Exam Classic',
    highPriority: true,
    code: `int x[8] = {14, -45, 67, 23, -56, 34, 24, -56};
for (int i = 4; i < 7; i++)
    x[i] = x[i + 1];
for (int k = 0; k < 8; k++)
    cout << x[k] << " ";`,
    expectedOutput: '14 -45 67 23 34 24 -56 -56',
    acceptedOutputs: ['14 -45 67 23 34 24 -56 -56', '14 -45 67 23 34 24 -56 -56 '],
    choices: ['14 -45 67 23 34 24 -56 -56', '14 -45 67 23 -56 -56 -56 -56', '14 -45 67 23 34 24 24 -56', '14 -45 67 23 -56 34 24 -56'],
    hint: 'i runs 4, 5, 6 (ascending). Each step copies the NEXT element left by 1 slot.',
    trapTag: 'Forward Left-Shift',
    explanation: 'i=4: x[4]=x[5]=34. i=5: x[5]=x[6]=24. i=6: x[6]=x[7]=-56. x[7] stays -56. Elements 0..3 are untouched. Result: 14 -45 67 23 34 24 -56 -56.',
    steps: [
      { line: 1, vars: {}, arrayState: { name: 'x', values: [14, -45, 67, 23, -56, 34, 24, -56] }, output: '', note: 'Initial array x[8].' },
      { line: 3, vars: { i: 4 }, changed: ['i'], arrayState: { name: 'x', values: [14, -45, 67, 23, 34, 34, 24, -56], highlightIdx: 4, readIdx: 5 }, output: '', note: 'i=4: x[4] = x[5] (34).' },
      { line: 3, vars: { i: 5 }, changed: ['i'], arrayState: { name: 'x', values: [14, -45, 67, 23, 34, 24, 24, -56], highlightIdx: 5, readIdx: 6 }, output: '', note: 'i=5: x[5] = x[6] (24).' },
      { line: 3, vars: { i: 6 }, changed: ['i'], arrayState: { name: 'x', values: [14, -45, 67, 23, 34, 24, -56, -56], highlightIdx: 6, readIdx: 7 }, output: '', note: 'i=6: x[6] = x[7] (-56). Loop ends (7 < 7 is false).' },
      { line: 5, vars: {}, arrayState: { name: 'x', values: [14, -45, 67, 23, 34, 24, -56, -56] }, output: '14 -45 67 23 34 24 -56 -56', note: 'Final array printed.' },
    ],
  },
  {
    id: 't-arr-shift-bwd',
    moduleId: 'arrays1d',
    title: 'Array Backward Shift Cascade Trap (Sheet 4 Q3b)',
    source: 'Sheet 4 (Arrays) Q3b',
    difficulty: 'Killer Trap',
    highPriority: true,
    code: `int x[8] = {14, -45, 67, 23, -56, 34, 24, -56};
for (int i = 5; i > 1; i--)
    x[i] = x[i + 1];
for (int k = 0; k < 8; k++)
    cout << x[k] << " ";`,
    expectedOutput: '14 -45 24 24 24 24 24 -56',
    acceptedOutputs: ['14 -45 24 24 24 24 24 -56', '14 -45 24 24 24 24 24 -56 '],
    choices: ['14 -45 24 24 24 24 24 -56', '14 -45 23 -56 34 24 24 -56', '14 -45 67 23 34 24 -56 -56', '14 -45 34 34 34 34 24 -56'],
    hint: 'i counts DOWN (5, 4, 3, 2)! At i=5, x[5] becomes 24. Then at i=4, x[4] reads the NEW x[5]!',
    trapTag: 'Backward Overwrite Cascade',
    explanation: 'HUGE EXAM TRAP! Because i decrements while assigning x[i] = x[i+1]: i=5 sets x[5] = x[6] = 24; i=4 sets x[4] = x[5] = 24; i=3 sets x[3] = x[4] = 24; i=2 sets x[2] = x[3] = 24! The value 24 cascades across indices 5, 4, 3, 2!',
    steps: [
      { line: 1, vars: {}, arrayState: { name: 'x', values: [14, -45, 67, 23, -56, 34, 24, -56] }, output: '', note: 'Initial array x[8]. Watch x[6] = 24.' },
      { line: 3, vars: { i: 5 }, changed: ['i'], arrayState: { name: 'x', values: [14, -45, 67, 23, -56, 24, 24, -56], highlightIdx: 5, readIdx: 6 }, output: '', note: 'i=5: x[5] = x[6] = 24.' },
      { line: 3, vars: { i: 4 }, changed: ['i'], arrayState: { name: 'x', values: [14, -45, 67, 23, 24, 24, 24, -56], highlightIdx: 4, readIdx: 5 }, output: '', note: 'i=4: x[4] reads UPDATED x[5] -> ALSO becomes 24!' },
      { line: 3, vars: { i: 3 }, changed: ['i'], arrayState: { name: 'x', values: [14, -45, 67, 24, 24, 24, 24, -56], highlightIdx: 3, readIdx: 4 }, output: '', note: 'i=3: x[3] = x[4] -> 24!' },
      { line: 3, vars: { i: 2 }, changed: ['i'], arrayState: { name: 'x', values: [14, -45, 24, 24, 24, 24, 24, -56], highlightIdx: 2, readIdx: 3 }, output: '', note: 'i=2: x[2] = x[3] -> 24! Loop stops since i > 1 fails at i = 1.' },
      { line: 5, vars: {}, arrayState: { name: 'x', values: [14, -45, 24, 24, 24, 24, 24, -56] }, output: '14 -45 24 24 24 24 24 -56', note: 'Five 24s in a row: 14 -45 24 24 24 24 24 -56!' },
    ],
  },
  {
    id: 't-cstring-buffer',
    moduleId: 'arrays1d',
    title: 'C-String Size (\\0) & cin >> Whitespace Buffer',
    source: 'Lec 10 Arrays (p.26–28)',
    difficulty: 'Exam Classic',
    highPriority: true,
    code: `// User enters: Hello there
char s1[20], s2[] = "hi";
cin >> s1;
cout << sizeof(s2) << "|" << s1 << "|";
cin >> s1;
cout << s1;`,
    expectedOutput: '3|Hello|there',
    choices: ['3|Hello|there', '2|Hello|there', '3|Hello there|', '2|Hello|Hello'],
    hint: 's2 = "hi" has an implicit null character \'\\0\'! And cin >> stops at the space, leaving "there" waiting in the input buffer.',
    trapTag: 'Null Terminator + Input Buffer',
    explanation: 'char s2[] = "hi" stores {\'h\', \'i\', \'\\0\'}, so sizeof(s2) is 3 (NOT 2!). First cin >> s1 reads "Hello" and stops at the space; "there" remains in the buffer and is immediately read by the second cin >> s1!',
    steps: [
      { line: 2, vars: { 'sizeof(s2)': 3 }, arrayState: { name: 's2', values: ["'h'", "'i'", "'\\0'"] }, output: '', note: 's2 has 3 bytes: h, i, and implicit null terminator \\0.' },
      { line: 3, vars: { s1: '"Hello"', buffer: '"there"' }, changed: ['s1'], output: '', note: 'First cin >> stops at whitespace -> s1 = "Hello", "there" stays in buffer.' },
      { line: 4, vars: { s1: '"Hello"' }, output: '3|Hello|', note: 'Prints 3|Hello|.' },
      { line: 5, vars: { s1: '"there"', buffer: '(empty)' }, changed: ['s1'], output: '3|Hello|', note: 'Second cin >> reads remaining word "there" from buffer!' },
      { line: 6, vars: { s1: '"there"' }, output: '3|Hello|there', note: 'Final output: 3|Hello|there.' },
    ],
  },
  {
    id: 't-2d-diag',
    moduleId: 'arrays2d',
    title: '2D Matrix Main Diagonal vs Above Diagonal Sum',
    source: 'Lec 10 Arrays (p.46 Assignment)',
    difficulty: 'Exam Classic',
    highPriority: true,
    code: `int m[3][3] = { {1, 2, 3},
                {4, 5, 6},
                {7, 8, 9} };
int diag = 0, above = 0;
for (int r = 0; r < 3; r++)
    for (int c = 0; c < 3; c++) {
        if (r == c) diag += m[r][c];
        else if (r < c) above += m[r][c];
    }
cout << diag << " " << above;`,
    expectedOutput: '15 11',
    choices: ['15 11', '15 19', '15 30', '12 11'],
    hint: 'Main diagonal (r == c): m[0][0], m[1][1], m[2][2]. Above diagonal (r < c): m[0][1], m[0][2], m[1][2].',
    trapTag: '2D Diagonal Index Conditions',
    explanation: 'Main diagonal (r==c): 1 + 5 + 9 = 15. Above main diagonal (r < c): m[0][1]=2, m[0][2]=3, m[1][2]=6 -> 2 + 3 + 6 = 11. (Below diagonal r > c would be 4 + 7 + 8 = 19.)',
    steps: [
      { line: 7, vars: { r: 0, c: 0, diag: 1, above: 0 }, changed: ['diag'], condition: { expr: 'r==c (0==0) -> diag += 1', result: 'true' }, output: '', note: 'Row 0, Col 0 is on main diagonal -> diag = 1.' },
      { line: 8, vars: { r: 0, c: 2, diag: 1, above: 5 }, changed: ['above'], condition: { expr: 'r<c: m[0][1]=2, m[0][2]=3 -> above = 5', result: 'true' }, output: '', note: 'Rest of Row 0 has r < c -> above = 2 + 3 = 5.' },
      { line: 8, vars: { r: 1, c: 2, diag: 6, above: 11 }, changed: ['diag', 'above'], condition: { expr: 'm[1][1]=5 (diag=6), m[1][2]=6 (above=11)', result: 'true' }, output: '', note: 'Row 1: m[1][0]=4 skipped (r>c), m[1][1]=5 added to diag, m[1][2]=6 added to above.' },
      { line: 7, vars: { r: 2, c: 2, diag: 15, above: 11 }, changed: ['diag'], condition: { expr: 'm[2][2]=9 -> diag = 15', result: 'true' }, output: '', note: 'Row 2: m[2][0]=7, m[2][1]=8 skipped; m[2][2]=9 added to diag -> 15.' },
      { line: 10, vars: { diag: 15, above: 11 }, output: '15 11', note: 'Outputs 15 11.' },
    ],
  },
  {
    id: 't-func-comma-ret',
    moduleId: 'functions',
    title: 'Comma Operator Inside return Statement',
    source: 'Lec 10 Functions (p.17)',
    difficulty: 'Killer Trap',
    highPriority: true,
    code: `int funcRet1() {
    int x = 45;
    return 23, x;
}
int funcRet2(int z) {
    int a = 2, b = 3;
    return 2 * a + b, z + b;
}
int main() {
    int num = 4;
    cout << funcRet1() << " " << funcRet2(num);
}`,
    expectedOutput: '45 7',
    choices: ['45 7', '23 7', '23 45', 'Compile Error'],
    hint: 'A C++ function returns ONLY ONE value. The comma operator (expr1, expr2) evaluates both and returns the RIGHTMOST expression!',
    trapTag: 'Comma Operator in return',
    explanation: 'In C++, return expr1, expr2; uses the comma operator, which discards expr1 and returns ONLY expr2! So funcRet1() returns x (45), and funcRet2(4) returns z + b = 4 + 3 = 7 -> prints 45 7.',
    steps: [
      { line: 3, vars: { x: 45 }, changed: ['x'], condition: { expr: 'return 23, x -> returns RIGHTMOST (45)', result: 'info' }, output: '', note: 'funcRet1() ignores 23 and returns 45.' },
      { line: 7, vars: { z: 4, a: 2, b: 3 }, changed: ['z', 'a', 'b'], condition: { expr: 'return 7, z+b -> returns RIGHTMOST (4+3 = 7)', result: 'info' }, output: '', note: 'funcRet2(4) evaluates 2*2+3 (discarded) and returns z + b = 7.' },
      { line: 11, vars: { num: 4 }, output: '45 7', note: 'main() prints 45 7.' },
    ],
  },
  {
    id: 't-func-val-vs-ref',
    moduleId: 'functions',
    title: 'Pass-by-Value vs Pass-by-Reference (&) + Default Arg',
    source: 'Lec 10 Functions (p.20) & Lab 8 (Slide 23)',
    difficulty: 'Killer Trap',
    highPriority: true,
    code: `void tryAdd(int score) { score += 10; }
void addBonus(int& score, int bonus = 10) { score += bonus; }

int main() {
    int s = 72;
    tryAdd(s);
    cout << s << " ";
    addBonus(s);
    cout << s << " ";
    addBonus(s, 12);
    cout << s;
}`,
    expectedOutput: '72 82 94',
    choices: ['72 82 94', '82 92 104', '72 72 72', '72 82 82'],
    hint: 'tryAdd takes a COPY (no &). addBonus takes int& score (reference!) with default bonus = 10.',
    trapTag: 'Value vs Reference & Default',
    explanation: 'tryAdd(s) passes by value -> modifies a local copy, so s stays 72! addBonus(s) passes by reference (&) with omitted bonus -> uses default 10, modifying s to 82! addBonus(s, 12) overrides default bonus with 12 -> s becomes 94! Output: 72 82 94.',
    steps: [
      { line: 5, vars: { 'main::s': 72 }, changed: ['main::s'], output: '', note: 's initialized to 72.' },
      { line: 1, vars: { 'main::s': 72, 'copy score': 82 }, changed: ['copy score'], condition: { expr: 'Pass by VALUE: copy changes, main::s unchanged!', result: 'info' }, output: '', note: 'tryAdd modifies its private copy to 82, which is destroyed on return.' },
      { line: 7, vars: { 'main::s': 72 }, output: '72 ', note: 'Prints 72.' },
      { line: 2, vars: { 'main::s': 82, bonus: 10 }, changed: ['main::s'], condition: { expr: 'Pass by REF (&) + default bonus=10', result: 'true' }, output: '72 ', note: 'addBonus(s) directly changes main::s to 72 + 10 = 82!' },
      { line: 9, vars: { 'main::s': 82 }, output: '72 82 ', note: 'Prints 82.' },
      { line: 2, vars: { 'main::s': 94, bonus: 12 }, changed: ['main::s', 'bonus'], condition: { expr: 'Pass by REF (&) + explicit bonus=12', result: 'true' }, output: '72 82 ', note: 'addBonus(s, 12) directly changes main::s to 82 + 12 = 94!' },
      { line: 11, vars: { 'main::s': 94 }, output: '72 82 94', note: 'Final output: 72 82 94.' },
    ],
  },
  {
    id: 't-func-defaults-overload',
    moduleId: 'functions',
    title: 'Default Arguments & Function Overloading',
    source: 'Lec 10 Functions (p.24) & Lab 8 (Slide 18)',
    difficulty: 'Exam Classic',
    highPriority: true,
    code: `int box(int l = 1, int w = 1, int h = 1) { return l * w * h; }
int op(int a, int b) { return a * b; }
float op(float a, float b) { return a / b; }

int main() {
    cout << box() << " " << box(10) << " " << box(10, 5) << " "
         << op(5, 2) << " " << op(5.0f, 2.0f);
}`,
    expectedOutput: '1 10 50 10 2.5',
    choices: ['1 10 50 10 2.5', '1 10 50 2 2.5', '0 10 50 10 2.5', '1 10 50 10 10'],
    hint: 'Omitted arguments fill from the RIGHTMOST defaults. op(5,2) picks int overload (*); op(5.0f,2.0f) picks float overload (/).',
    trapTag: 'Defaults + Overload Dispatch',
    explanation: 'box()=1*1*1=1; box(10)=10*1*1=10; box(10,5)=10*5*1=50. op(5,2) calls int overload -> 5*2=10. op(5.0f,2.0f) calls float overload -> 5.0/2.0=2.5.',
    steps: [
      { line: 1, vars: { 'box()': 1, 'box(10)': 10, 'box(10,5)': 50 }, changed: ['box()', 'box(10)', 'box(10,5)'], output: '1 10 50 ', note: 'Rightmost omitted params take default 1: 1, 10, 50.' },
      { line: 2, vars: { 'op(5,2)': 10 }, changed: ['op(5,2)'], condition: { expr: 'int args -> calls int op(int, int) -> a * b', result: 'true' }, output: '1 10 50 10 ', note: '5 * 2 = 10.' },
      { line: 3, vars: { 'op(5.0f,2.0f)': 2.5 }, changed: ['op(5.0f,2.0f)'], condition: { expr: 'float args -> calls float op(float, float) -> a / b', result: 'true' }, output: '1 10 50 10 2.5', note: '5.0f / 2.0f = 2.5.' },
    ],
  },
];
