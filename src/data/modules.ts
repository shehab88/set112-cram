import { ModuleInfo } from '../types';

export const MODULES: ModuleInfo[] = [
  {
    id: 'basics',
    number: 1,
    title: 'C++ Fundamentals, Data Types & I/O',
    shortTitle: 'Basics & Types',
    sources: ['Lec 1–3', 'Lab 1–3', 'Sheet 1 & 2'],
    weight: 'MEDIUM',
    estMinutes: 15,
    summary:
      'Program structure, valid identifiers & constants, memory sizes (sizeof), cin/cout, escape sequences, and integer vs floating-point truncation.',
    keyTakeaways: [
      'Identifiers: start with letter or _ ONLY; may contain letters, digits, _; case-sensitive; NO spaces, $, #, -, ., or C++ keywords.',
      'char uses single quotes for EXACTLY 1 character (\'A\'). string uses double quotes ("A"). bool prints as 1 (true) or 0 (false).',
      'Sizes (32/64-bit course table): char=1, bool=1, short=2, int=4, long=4, float=4 (7 digits), double=8 (15 digits).',
      'Constants: 075 = octal (base 8), 0x75A = hex (base 16), 32e-4 = double (0.0032), 3.14f = float, 123L = long, 324LL = long long.',
      'No semicolon after #include <iostream> or int main()! Every statement inside { } ends with ;.',
    ],
    cheatRules: [
      {
        title: 'Program Skeleton & Special Characters',
        code: `#include <iostream>   // NO semicolon! Preprocessor directive
#include <cmath>      // sqrt, pow, floor, ceil, fabs, abs
#include <string>     // string, getline, .length()
using namespace std;

int main() {
    cout << "Line1\\nLine2\\tTabbed\\n";
    return 0;
}`,
        note: 'Escape sequences go INSIDE quotes: \\n newline, \\t tab, \\\\ backslash, \\" double quote, \\\' single quote. endl has NO quotes and ends with lowercase L.',
      },
      {
        title: 'Data Types & sizeof() Table (Exam Favorite)',
        code: `char   c = 'A';       // 1 byte   (ASCII: ' '=32, '0'=48, 'A'=65, 'a'=97)
bool   ok = true;     // 1 byte   (prints 1 or 0; 0=false, nonzero=true)
short  s = 15;        // 2 bytes
int    x = 20;        // 4 bytes  (max ~2.14e9 -> 12! fits, 13! overflows)
long   l = 100000L;   // 4 bytes  (course slide table)
float  f = 2.5f;      // 4 bytes  (~7 decimal digits)
double d = 3.14159;   // 8 bytes  (~15 decimal digits; default for decimals)`,
        note: 'sizeof(type) is evaluated at compile time (bytes). str.length() counts characters at runtime (including spaces & punctuation).',
      },
      {
        title: 'Valid vs Invalid Identifiers & Constants (Sheet 1 Q1–Q3)',
        code: `// VALID identifiers:   totalSales, total_Sales, _at, m113_1, bluemoon
// INVALID identifiers: 115LLX (starts w/ digit), bus#1 (#), $x ($),
//                      sue's ('), my name (space), my-name (-), while (keyword)

// VALID constants:     15, -999 (int) | '*', 'x' (char) | "x" (string)
//                      25.123, 15.0, .123, 32e-4 (double)
// INVALID constants:   'xyz', '100', 'True', '-5' (>1 char in ' '), $155.75 ($)`,
        note: 'In single quotes, ONLY one character (or one escape like \'\\n\') is valid. Dollar signs are NEVER valid in C++ numbers or standard identifiers.',
        trap: true,
      },
      {
        title: 'Truncation vs Rounding (Sheet 2 Q1)',
        code: `double x = 2.7;
int a = x;               // 2  (truncates decimal part)
int b = (int)(x + 0.5);  // 3  (rounds to nearest int for x >= 0)
// TRAP when x < 0: x = -2.3 -> -2.3 + 0.5 = -1.8 -> (int)(-1.8) = -1 (WRONG!)`,
        note: 'For positive x: same when fractional part < 0.5; different when >= 0.5. For negative x, (int)(x + 0.5) moves toward zero and does NOT round properly!',
        trap: true,
      },
    ],
    commonTraps: [
      { bad: 'cout << a << b; // a=5, b=2 -> expects "5 2"', good: 'cout << a << " " << b; // prints "5 2"', why: 'Without " ", cout concatenates output directly -> prints 52!' },
      { bad: 'int total; total = total + x1;', good: 'int total = 0; total = total + x1;', why: 'Uninitialized local variables hold garbage values (Sheet 2 Q3 logic error #1).' },
      { bad: 'cin << x, y;', good: 'cin >> x >> y;', why: 'cin uses >> (extraction), NEVER << or commas between inputs (Sheet 2 Q2).' },
    ],
  },
  {
    id: 'operators',
    number: 2,
    title: 'Operators, Precedence, Casting & Short-Circuit',
    shortTitle: 'Operators & Traps',
    sources: ['Lec 3–4', 'Lab 2–4', 'Sheet 1, 2 & 3', 'Midterm Q1'],
    weight: 'CRITICAL',
    estMinutes: 25,
    summary:
      'Dr. Mayar’s #1 source of "What is the output?" traps: integer division, cast placement, ++/-- prefix vs postfix, short-circuit &&/||, and chained comparisons.',
    keyTakeaways: [
      'Integer division truncates BEFORE assignment/outer cast: (double)(3/4) = 0.0, whereas (double)3/4 = 0.75!',
      'Modulus % works on INTEGERS ONLY (13 % 5.0 is a compile error). Remainder of a < b is a (e.g. 3 % 4 == 3).',
      'Prefix ++x changes FIRST then uses new value. Postfix x++ uses OLD value then increments.',
      'Short-circuit: (false && RIGHT) SKIPS RIGHT! (true || RIGHT) SKIPS RIGHT! Any ++/-- on the skipped side NEVER runs!',
      'Precedence high -> low: () -> ++/-- (prefix), !, (cast) -> * / % -> + - -> < <= > >= -> == != -> && -> || -> = +=.',
    ],
    cheatRules: [
      {
        title: 'Exact Precedence Ladder (Memorize Top -> Bottom)',
        code: `1. ( )  [ ]  postfix x++ x--           (Highest)
2. prefix ++x --x   !   unary -   (type)cast
3. *   /   %                           (Left -> Right)
4. +   -                               (Left -> Right)
5. <   <=   >   >=                     (Left -> Right)
6. ==  !=                              (Left -> Right)
7. &&                                  (Short-circuits on false)
8. ||                                  (Short-circuits on true)
9. ?:                                  (Right -> Left)
10. =  +=  -=  *=  /=  %=              (Right -> Left, Lowest)`,
        note: 'Notice: ! binds tighter than ==/!= (!x == 0 means (!x) == 0). && binds tighter than || (A && B || C means (A && B) || C).',
        trap: true,
      },
      {
        title: 'Type Casting Placement Trap (Sheet 1 Q4 & Q5)',
        code: `int x = 3, y = 4, z = 5;
(double)(x / y) + z   // (3/4)=0 -> (double)0 + 5 = 5.0 (prints 5)
(double) x / y + z    // 3.0 / 4 = 0.75 -> 0.75 + 5 = 5.75
// Rule: (double) only casts the variable/expression IMMEDIATELY after it!`,
        note: 'Parentheses around (x / y) force integer division FIRST! Casting x alone promotes the division to double.',
        trap: true,
      },
      {
        title: 'Dr. Mayar’s Prefix/Postfix 3-Step Rule (Lec 4 p14)',
        code: `// Example: x = 2, y = 5;  z = ++x - y-- + x--;
// Step 1 (Prefix first):   ++x makes x = 3
// Step 2 (Evaluate expr):  z = 3 - 5 + 3 = 1
// Step 3 (Postfix after):  y-- makes y = 4, x-- makes x = 2`,
        note: 'For single-variable statements without modifying the same var twice in one expression: pre-increment updates BEFORE reading; post-increment reads OLD value then updates.',
      },
      {
        title: 'Short-Circuit & Chained Comparison Traps (Midterm Q1 & Sheet 3)',
        code: `// TRAP 1: Chained comparison DOES NOT WORK like math!
int x = 3;
if (4 > x > 2)  // Left-to-right: (4 > 3) is 1 (true), then (1 > 2) is 0 (FALSE)!

// TRAP 2: Short-circuit skips side effects (Midterm Q1 #3!)
int x = 10, y = 20;
if (x++ || y++) // x++ is 10 (true), x->11. Because left is TRUE, y++ NEVER RUNS (y stays 20)!

// TRAP 3: Double negation !! (Midterm Q1 #4!)
bool ok = 0;    // false
// !ok == 1 (true),  !!ok == 0 (false)!`,
        note: 'Always write range checks as (x > 2 && x < 4). NEVER write (2 < x < 4)!',
        trap: true,
      },
    ],
    commonTraps: [
      { bad: 'if (0 <= grade <= 100)', good: 'if (grade >= 0 && grade <= 100)', why: '(0 <= grade) produces 0 or 1, which is ALWAYS <= 100 — always true!' },
      { bad: 'if (payCode = 4)', good: 'if (payCode == 4)', why: '= assigns 4 (nonzero -> true!) instead of comparing. Silent logic killer (Lec 4 p24, Lec 5 p24).' },
      { bad: 'float avg = sum / 2; // sum is int 11', good: 'float avg = sum / 2.0;', why: '11 / 2 does integer division = 5 BEFORE storing in float as 5.0!' },
    ],
  },
  {
    id: 'selection',
    number: 3,
    title: 'Selection: if / else if, Nested if, Ternary & switch',
    shortTitle: 'Selection & switch',
    sources: ['Lec 5 & 7', 'Lab 4 & 5 (Video)', 'Sheet 3', 'Midterm Q1–Q4'],
    weight: 'HIGH',
    estMinutes: 20,
    summary:
      'Branching logic, dangling else pairing, if vs else-if execution differences, stray semicolon bugs, ternary ?: conversions, and switch/case rules + fall-through.',
    keyTakeaways: [
      'if / else if stops at the FIRST true branch and skips the rest. Separate if statements test EVERY condition independently!',
      'Dangling else rule: an else ALWAYS pairs with the NEAREST unmatched if — indentation is ignored by the compiler!',
      'switch(expr) ONLY accepts integral types (int, char, bool, short, long). NEVER float, double, or string!',
      'case labels MUST be compile-time constants (e.g., case 1:, case \'A\':, case 1+2:). NEVER variables (case a:), duplicates, floats, strings, or commas (case 1,2:).',
      'Missing break in switch causes FALL-THROUGH: execution keeps running through subsequent cases until a break or closing }!',
    ],
    cheatRules: [
      {
        title: 'Valid vs Invalid switch & case (Lec 7 p19 & Sheet 3 p10)',
        code: `// VALID switch:   switch(a), switch(a+b), switch(ch1+a), switch(age >= 18), switch('a')
// INVALID switch: switch(a + 12.2), switch(floatVar), switch("hello")

// VALID case:     case 1:, case 1 + 2:, case 'a':, case true:, case 'a' < 'b':
// INVALID case:   case "str":, case 1.2:, case a:, case a + b:, case 1,2,3:, case 0, (comma!)`,
        note: 'Remember: duplicate case labels (two case 1:) and missing closing } are compile errors! Every case label ends with a COLON (:), not a comma or semicolon.',
        trap: true,
      },
      {
        title: 'Switch Fall-Through & Grouping Cases (Lec 7 p21–22)',
        code: `switch (score / 10) {
  case 10:
  case 9:  grade = 'A'; break; // 90..100 share one body
  case 8:  grade = 'B'; break;
  case 7:  grade = 'C'; break;
  case 6:  grade = 'D'; break;
  case 5: case 4: case 3: case 2: case 1: case 0:
           grade = 'F'; break;
  default: cout << "Invalid";
}`,
        note: 'If case 6: has NO break before default:, matching case 6 runs BOTH case 6 AND default (Sheet 3 Q8 trap: y=1 then y+=1 -> y=2!).',
        trap: true,
      },
      {
        title: 'Conditional (Ternary) Operator ?: (Lec 7 p11–14, Sheet 3 p9)',
        code: `// Syntax:  variable = (condition) ? exprIfTrue : exprIfFalse;
z = (x >= y) ? (x - y) : (y - x);

// Equivalent if/else:
if (x >= y) z = x - y;
else        z = y - x;

// Direct in cout (wrap in parentheses because << has higher precedence than ?:):
cout << (time < 18 ? "Good day." : "Good evening.");`,
        note: 'Nested ternary works right-to-left: (n == 0) ? "Zero" : ((n > 0) ? "Positive" : "Negative").',
      },
      {
        title: 'Stray Semicolon Killer (Sheet 3 p8, Lec 5 p10)',
        code: `if (score >= 60);             // <-- BUG! Empty body ends here!
    cout << "You pass.";      // Always runs!
else;                         // <-- COMPILE ERROR: unmatched else!
    cout << "You fail.";`,
        note: 'Never put a semicolon right after if (...), else, for (...), or while (...) — ONLY do { ... } while (...); gets a semicolon!',
        trap: true,
      },
    ],
    commonTraps: [
      { bad: 'if (x > mx) mx = x; else if (x < mn) mn = x;', good: 'if (x > mx) mx = x; if (x < mn) mn = x;', why: 'With else if, if x updates mx, mn is NEVER checked (Programming Sheet 3 p7 trap!).' },
      { bad: 'if (n % 2 == 0) ... else if (n % 2 == 0 && n % 10 == 0)', good: 'Put the MOST SPECIFIC condition (&&) FIRST!', why: 'If n=20, checking % 2 == 0 first catches it and skips the combined branch (Lab 4 Slide 20).' },
      { bad: 'switch (a) { case 1: x += 5; case 2: x += 10; }', good: 'Add break; at the end of every case unless fall-through is intended.', why: 'Without break;, case 1 falls straight into case 2 and executes x += 10 too!' },
    ],
  },
  {
    id: 'loops',
    number: 4,
    title: 'Repetition: for, while, do-while, Nested Loops, break & continue',
    shortTitle: 'Loops & Patterns',
    sources: ['Lec 8 & 9', 'Lab 6 (PPTX + Video)', 'Sheet 3 (Loops)'],
    weight: 'CRITICAL',
    estMinutes: 30,
    summary:
      'POST-MIDTERM HEAVYWEIGHT! Master loop execution order, for↔while conversions, break vs continue, nested loop counts, series summations, sentinel loops, and star patterns.',
    keyTakeaways: [
      'for (init; cond; update) runs: (1) init ONCE -> (2) test cond -> (3) body -> (4) update -> repeat (2).',
      'while checks BEFORE body (runs 0+ times). do-while checks AFTER body (runs AT LEAST ONCE; ends with semicolon ;).',
      'break immediately EXITS the innermost loop (or switch). continue SKIPS the rest of the current iteration and jumps to update (for) or condition (while/do-while).',
      'for (int i = 0; i < 5; i++); has an EMPTY body — runs 5 times doing nothing, then next line runs ONCE (with i = 5 if declared outside)!',
      'Post vs Pre in for-condition (Lec 8 p14): for(i=0; i++<10;) prints 1..10 (10 items), while for(int i=0; ++i<10;) prints 1..9 (9 items)!',
    ],
    cheatRules: [
      {
        title: 'for ↔ while Exact Conversion (Sheet 3 Q2, Lec 8 p8)',
        code: `// FOR loop:
for (int i = 0; i < n; i++) {
    cin >> x;
    if (x == i) ++count;
}
// EQUIVALENT WHILE loop:
int i = 0;
while (i < n) {
    cin >> x;
    if (x == i) ++count;
    i++;
}`,
        note: 'Watch out when converting with continue: in a for loop, continue still executes i++, whereas in a while loop, continue BEFORE i++ causes an INFINITE LOOP!',
        trap: true,
      },
      {
        title: 'break vs continue in Loops (Lec 8 p21–24)',
        code: `// BREAK: stops loop when x == 5 -> prints: 1 2 3 4  (final x = 5)
for (x = 1; x <= 10; x++) {
    if (x == 5) break;
    cout << x << " ";
}
// CONTINUE: skips 5 only -> prints: 1 2 3 4 6 7 8 9 10
for (int x = 1; x <= 10; x++) {
    if (x == 5) continue;
    cout << x << " ";
}`,
        note: 'In nested loops, break and continue ONLY affect the INNERMOST loop they are directly inside.',
      },
      {
        title: 'Nested Loop Count & Triangle Formula (Sheet 3 Q1 & Q10)',
        code: `for (int i = 0; i < 10; ++i) {
    for (int j = 0; j < i; j++)
        cout << i * j;      // runs 0+1+2+...+9 = 45 times! Last val: 9*8 = 72
    cout << "Good Luck";    // runs 10 times (i = 0..9)
}`,
        note: 'Sum of 0 + 1 + 2 + ... + (n-1) = n*(n-1)/2. For n=10: 10*9/2 = 45.',
        trap: true,
      },
      {
        title: 'Digit Extraction & Series Patterns (Sheet 3 Q3–Q5, Lec 9)',
        code: `// Digit reversal (6543 -> 3456) & Digit counting:
do { cout << (num % 10); num /= 10; } while (num != 0);

// Alternating sign Taylor series (sin x = x - x^3/3! + x^5/5! - ...):
bool sign = true;
for (int i = 1; i <= 10; i += 2) {
    double fact = 1;
    for (int j = 1; j <= i; j++) fact *= j;
    if (sign) sum += pow(x, i) / fact;
    else      sum -= pow(x, i) / fact;
    sign = !sign;
}`,
        note: 'Always declare sum = 0.0 (double) and fact = 1 (never 0!), and cast/use double i in fractions like (2*i - 1) / (i * i) so C++ doesn’t do integer division!',
      },
    ],
    commonTraps: [
      { bad: 'for (int i = 1; i <= n; i++) sum += 1 / i;', good: 'for (int i = 1; i <= n; i++) sum += 1.0 / i;', why: '1 / i is integer division = 0 for all i >= 2! Use 1.0 / i or double i.' },
      { bad: 'for (int i = 1; i <= 5; i++) cout << "Hi\\n"; cout << "*\\n";', good: 'Wrap multiple lines in { } if both belong in the loop!', why: 'Without { }, ONLY the first statement repeats 5 times; "*" prints ONCE (Lec 8 p6).' },
      { bad: 'int fact = 1; // for n = 15', good: 'long long fact = 1; // int maxes at 12!, long long maxes at 20!', why: '13! = 6,227,020,800 exceeds 32-bit int max (2,147,483,647) — Sheet 3 Q9 overflow question!' },
    ],
  },
  {
    id: 'arrays1d',
    number: 5,
    title: '1D Arrays & C-Strings',
    shortTitle: '1D Arrays & Strings',
    sources: ['Lec 10 Arrays (p1–29)', 'Lab 7', 'Sheet 4'],
    weight: 'CRITICAL',
    estMinutes: 25,
    summary:
      'POST-MIDTERM HEAVYWEIGHT! Array declaration rules, zero-based indexing, legal/illegal operations, forward vs backward shifting trap, linear search, reverse, and char[] null terminator.',
    keyTakeaways: [
      'Indices run from 0 to size - 1. Accessing a[size] is OUT OF BOUNDS! Standard loop: for (int i = 0; i < size; i++).',
      'Size MUST be a compile-time positive constant (literal or const int). Too many initializers = COMPILE ERROR; too few = rest become 0.',
      'Cannot copy or cin/cout numeric arrays directly (yourList = myList; and cin >> arr; are ILLEGAL — must use a loop!).',
      'C-strings ARE the exception: char s[] = "hello"; has 6 elements (\'h\',\'e\',\'l\',\'l\',\'o\',\'\\0\'), and cout << s prints until \'\\0\'.',
      'cin >> charArr stops at whitespace (leaving remaining words in buffer); getline(cin, cppString) reads the entire line including spaces.',
    ],
    cheatRules: [
      {
        title: 'Legal vs Illegal Array Declarations (Sheet 4 Q1, Lec 10 p10–12)',
        code: `float payroll[f];               // ILLEGAL if f is not a const int!
int workers[3] = {6, 8, 8, 0};  // ILLEGAL: 4 initializers for size 3!
int freq[12] = {0,3,7,...,2};   // LEGAL: 12 initializers for size 12
int a[5] = {0};                 // LEGAL: ALL 5 elements initialized to 0
int b[5] = {10, 20};            // LEGAL: {10, 20, 0, 0, 0}
int c[] = {1, 2, 3, 4, 5};      // LEGAL: size automatically set to 5
yourList = myList;              // ILLEGAL: must copy element-by-element in a loop!`,
        note: 'Partial initialization ALWAYS fills remaining rightmost elements with 0, NOT garbage. Uninitialized int a[5]; holds garbage!',
        trap: true,
      },
      {
        title: 'Subscript Expression Traps (Sheet 4 Q2)',
        code: `// X = {10.0, 15.0, 6.0, 5.0, 20.0, 0.0, 1.5, 2.5},  int i = 3;
X[i] + 1   // X[3] + 1 = 5.0 + 1 = 6.0
X[i + 1]   // X[4]     = 20.0
X[i / 2]   // X[3/2] = X[1] = 15.0  (INTEGER division inside [ ]!)
X[i] / 2   // 5.0 / 2  = 2.5        (double division OUTSIDE [ ]!)
X[i * 2]   // X[6]     = 1.5
X[X[i]]    // X[5]     = 0.0        (nested index; works if X[i] is int/cast)`,
        note: 'Always evaluate what is INSIDE [ ] completely before looking up the array cell!',
        trap: true,
      },
      {
        title: 'Forward vs Backward Shift Trap (Sheet 4 Q3 — MUST MASTER!)',
        code: `// x = {14, -45, 67, 23, -56, 34, 24, -56}
// (a) Forward:  for (int i = 4; i < 7; i++) x[i] = x[i+1];
//     i=4: x[4]=x[5]=34;  i=5: x[5]=x[6]=24;  i=6: x[6]=x[7]=-56;
//     Result: {14, -45, 67, 23, 34, 24, -56, -56}  (clean left-shift!)

// (b) Backward: for (int i = 5; i > 1; i--) x[i] = x[i+1];
//     i=5: x[5]=x[6]=24;  i=4: x[4]=x[5]=24;  i=3: x[3]=x[4]=24;  i=2: x[2]=x[3]=24;
//     Result: {14, -45, 24, 24, 24, 24, 24, -56}  (CASCADE OVERWRITE!)`,
        note: 'Because i decreases while reading x[i+1], you keep reading the value you JUST overwrote on the previous iteration!',
        trap: true,
      },
      {
        title: 'C-Strings & Input Buffer Behavior (Lec 10 p26–29)',
        code: `char s1[] = "hello";   // size is 6! {'h','e','l','l','o','\\0'}
char s2[20];
cin >> s2;             // User types "Hello there" -> s2 = "Hello"
                       // "there" STAYS in the input buffer for the next cin >>!
for (int i = 0; s2[i] != '\\0'; i++) cout << s2[i] << ' ';
// For full line with spaces: string str; getline(cin, str);`,
        note: 'Never forget the extra +1 slot for the null terminator \'\\0\' in char arrays: char s[10] holds at most 9 visible characters!',
      },
    ],
    commonTraps: [
      { bad: 'for (int i = 0; i <= 5; i++) cin >> a[i]; // size 5', good: 'for (int i = 0; i < 5; i++) cin >> a[i];', why: 'a[5] is out of bounds (valid indices are 0..4). Lab 7 Slide 6 explicit exam warning!' },
      { bad: 'int mx = 0; for (int i=0; i<n; i++) if (a[i]>mx) mx=a[i];', good: 'int mx = a[0]; for (int i=1; i<n; i++) if (a[i]>mx) mx=a[i];', why: 'Initializing mx = 0 FAILS if all array elements are negative!' },
      { bad: 'Linear search without break; (returns LAST index)', good: 'if (a[i] == x) { pos = i; break; }', why: 'Lab 7 Practice 3 asks for the FIRST occurrence -> break immediately on match!' },
    ],
  },
  {
    id: 'arrays2d',
    number: 6,
    title: '2D Arrays (Matrices) & Diagonal/Row/Col Processing',
    shortTitle: '2D Matrices',
    sources: ['Lec 10 Arrays (p30–46)'],
    weight: 'CRITICAL',
    estMinutes: 20,
    summary:
      'POST-MIDTERM FINAL EXAM FAVORITE! 2D declaration matrix[ROWS][COLS], nested loop traversal, row vs column sums & maxes, main/upper/lower diagonals, and table [100][2].',
    keyTakeaways: [
      'Declaration: type name[ROWS][COLS]; -> FIRST index is ALWAYS ROW (0..ROWS-1), SECOND index is ALWAYS COLUMN (0..COLS-1).',
      'Row-by-row processing: OUTER loop = row, INNER loop = col. Reset sum=0 (or largest=m[row][0]) INSIDE the outer loop!',
      'Column-by-column processing: OUTER loop = col, INNER loop = row. Reset sum=0 (or largest=m[0][col]) INSIDE the outer loop!',
      'Square matrix N×N diagonals (Lec 10 p46 Assignment!): Main diagonal: row == col | Above main: row < col | Below main: row > col | Anti-diagonal: row + col == N - 1.',
      '1st row is row == 0; last row is row == ROWS - 1. Initialize unspecified elements in { {...}, {...} } to 0.',
    ],
    cheatRules: [
      {
        title: 'All 5 Operations from Lec 10 p46 Assignment (MEMORIZE!)',
        code: `// For square matrix m[N][N]:
// 1. Main diagonal:        if (r == c)       mainSum += m[r][c];
// 2. Above main diagonal:  if (r < c)        aboveSum += m[r][c];
// 3. Below main diagonal:  if (r > c)        belowSum += m[r][c];
// 4. First & Last row:     for (int c = 0; c < N; c++)
//                              flSum += m[0][c] + m[N - 1][c];
// 5. Average of each row:
for (int r = 0; r < N; r++) {
    double rowSum = 0;
    for (int c = 0; c < N; c++) rowSum += m[r][c];
    cout << "Row " << r << " avg = " << rowSum / N << endl;
}`,
        note: 'Notice how clean the conditions r == c, r < c, r > c are! Test the interactive 4×4 Matrix Visualizer right below to lock them into muscle memory.',
        trap: true,
      },
      {
        title: 'Sum & Max by Row vs by Column (Lec 10 p40–44)',
        code: `// SUM / MAX OF EACH ROW (outer = row, inner = col):
for (int r = 0; r < ROWS; r++) {
    int sum = 0, mx = m[r][0];
    for (int c = 0; c < COLS; c++) {
        sum += m[r][c];
        if (m[r][c] > mx) mx = m[r][c];
    }
}
// SUM / MAX OF EACH COLUMN (outer = col, inner = row):
for (int c = 0; c < COLS; c++) {
    int sum = 0, mx = m[0][c];
    for (int r = 0; r < ROWS; r++) {
        sum += m[r][c];
        if (m[r][c] > mx) mx = m[r][c];
    }
}`,
        note: 'CRITICAL BUG TO AVOID: forgetting to reset sum = 0 INSIDE the outer loop causes sums to accumulate across all previous rows/columns!',
        trap: true,
      },
      {
        title: 'Tabular 2D Array: ID & Quantity (Lec 10 p45)',
        code: `int items[100][2]; // items[i][0] = id,  items[i][1] = quantity
int maxQty = items[0][1], maxId = items[0][0];
for (int i = 1; i < 100; i++) {
    if (items[i][1] > maxQty) {
        maxQty = items[i][1];
        maxId  = items[i][0];
    }
}`,
        note: 'Whenever you update maxQty, you MUST also update maxId in the same if block!',
      },
    ],
    commonTraps: [
      { bad: 'int sum = 0; for(r...) { for(c...) sum+=m[r][c]; cout<<sum; }', good: 'Reset sum = 0 INSIDE the outer loop before each row/column!', why: 'Otherwise Row 2 prints Row 1 + Row 2 instead of just Row 2!' },
      { bad: 'm[col][row] when looping col < COLS, row < ROWS on non-square matrix', good: 'ALWAYS index as m[row][col] — only swap which loop is outer vs inner!', why: 'Swapping indices inside [ ][ ] goes out of bounds on rectangular matrices (e.g., 7×6)!' },
      { bad: 'Accessing row 4 as m[4][c] when prompt says "4th row" vs "row number 4"', good: 'Zero-indexed: 1st row = index 0, 5th row = index 4, last row = ROWS - 1.', why: 'Lec 10 p37 notes: "row 4 (fifth row)". Be careful with 0-based vs 1-based wording!' },
    ],
  },
  {
    id: 'functions',
    number: 7,
    title: 'Functions: Prototypes, Scope, Pass-by-Ref, Defaults, Overloading & Arrays',
    shortTitle: 'Functions',
    sources: ['Lec 10 Functions (p1–29)', 'Lab 8 (PPTX)'],
    weight: 'CRITICAL',
    estMinutes: 30,
    summary:
      'POST-MIDTERM HEAVYWEIGHT! Predefined <cmath>/<cctype> library, 4 function types, prototypes, comma-return trap, local/global scope, pass-by-value vs &, default params, overloading, and passing arrays.',
    keyTakeaways: [
      'Prototype goes ABOVE main() when definition is below main(); ends with a semicolon: double maximum(double, double, double);',
      'Pass by VALUE (int x) copies the argument — changes inside function do NOT affect caller! Pass by REFERENCE (int& x) modifies the caller’s original variable!',
      'Arrays passed to functions (double arr[], int size) automatically pass by reference (no & needed, always pass size too).',
      'Default arguments MUST be on the RIGHTMOST parameters ONLY, and written ONCE (in the prototype, NEVER repeated in the definition!).',
      'Function Overloading: same name + DIFFERENT parameter count OR parameter types. Differing by RETURN TYPE ONLY is a COMPILE ERROR!',
      'Comma-return trap (Lec 10 p17): return 23, x; evaluates left-to-right and returns ONLY the LAST value (x)!',
    ],
    cheatRules: [
      {
        title: 'Predefined Functions Table (Lec 10 p4–5 — Know Header & Types!)',
        code: `// <cmath>  (mostly double -> double)
abs(x)      // int/double -> abs(-7) = 7
fabs(x)     // double -> fabs(-5.67) = 5.67
ceil(x)     // round UP:   ceil(56.34) = 57.0
floor(x)    // round DOWN: floor(45.67) = 45.0
pow(x, y)   // x^y:        pow(2, 3) = 8.0, pow(0.16, 0.5) = 0.4
sqrt(x)     // x >= 0:     sqrt(4.0) = 2.0
cos(x)      // radians:    cos(0.0) = 1.0
exp(x)      // e^x:        exp(1.0) = 2.71828

// <cctype> (int -> int)
islower(c)  // nonzero(true) if 'a'..'z'    isupper(c)  // if 'A'..'Z'
tolower(c)  // 'A' -> 'a'                   toupper(c)  // 'a' -> 'A'`,
        note: 'Remember: fabs(-144.45) = 144.45 -> floor = 144.0 -> sqrt = 12.0 (Sheet 1 Q4!).',
      },
      {
        title: 'The 4 Function Types & Value vs Reference (Lab 8 & Lec 10)',
        code: `void printBox();                       // Type 1: no params, no return
void greet(string name);               // Type 2: params, no return (cannot do x = greet(...))
int  readAge();                        // Type 3: no params, returns value
int  addition(int a, int b);           // Type 4: params + returns value

void byValue(int n)  { n = 15; }       // Caller unchanged!
void byRef(int& n)   { n += 10; }      // Caller MODIFIED directly!
void swap(int& a, int& b) { int t=a; a=b; b=t; } // MUST use &!`,
        note: 'A void function cannot return a value (return 5; is an error), though plain return; is valid to exit early. Functions CANNOT be defined inside another function!',
      },
      {
        title: 'Default Arguments, Overloading & Scope Rules (Lab 8 p14–24)',
        code: `// DEFAULTS: rightmost only! Put default ONLY in prototype:
int boxVolume(int l = 1, int w = 1, int h = 1);   // prototype
int boxVolume(int l, int w, int h) { return l*w*h; } // NO "=1" here!
// INVALID: void f(int a = 1, int b);  <-- non-default after default!

// OVERLOADING: must differ in param COUNT or TYPES:
int   operate(int a, int b);     // OK
float operate(float a, float b); // OK (different param types)
float area(float s);             // OK
float area(float l, float w);    // OK (different param count)
// INVALID: int f(int a); float f(int a); <-- return type alone = ERROR!`,
        note: 'Local variables live ONLY inside their function ("locked room"). Global variables (outside all functions) are visible everywhere.',
        trap: true,
      },
      {
        title: 'Comma-Return Trap & Passing Arrays (Lec 10 p17 & p27)',
        code: `int funcRet1() { int x = 45; return 23, x; }  // returns 45 (LAST value!)
int funcRet2(int z) { int a=2, b=3; return 2*a+b, z+b; } // returns z+b!

// Passing 1D array to a function:
double findLargest(double arr[], int size) {
    double max = arr[0];
    for (int i = 1; i < size; i++)
        if (arr[i] > max) max = arr[i];
    return max;
}
// Call: findLargest(numbers, 10);  // pass array NAME without [ ]!`,
        note: 'When calling a function with an array, write findLargest(numbers, 10) — NEVER findLargest(numbers[], 10)!',
        trap: true,
      },
    ],
    commonTraps: [
      { bad: 'void f(int a = 1, int b)', good: 'void f(int b, int a = 1)', why: 'Defaults must be assigned right-to-left with no gaps (Lab 8 Slide 24 #4).' },
      { bad: 'int f(int x); double f(int x);', good: 'Differ in parameter count or parameter types!', why: 'Return type is NOT part of a function signature for overloading (Lab 8 Slide 24 #5).' },
      { bad: 'int f() { int x = 10; } int main() { f(); cout << x; }', good: 'Return x and capture it: int x = f(); cout << x;', why: 'Local variables disappear when the function ends and do NOT leak into main()!' },
    ],
  },
];

export const CRAM_SCHEDULE = [
  { phase: 'Sprint 1 (35 min)', title: 'Post-Midterm High-Yield Core: Loops & Patterns', target: 'Read Module 4 Cram Sheet -> Nail all Loops Trace problems -> Fill-in-the-Blanks for Series, sin(x), Sentinel Avg/Min/Max, and Diamond.', moduleId: 'loops' as const },
  { phase: 'Sprint 2 (40 min)', title: '1D & 2D Arrays + C-Strings (Guaranteed Big Marks)', target: 'Read Modules 5 & 6 -> Run Interactive 2D Matrix & Shift Visualizers -> Nail Sheet 4 Array Traps -> Practice 2D Diagonals + Linear Search Blueprints.', moduleId: 'arrays2d' as const },
  { phase: 'Sprint 3 (40 min)', title: 'Functions: Scope, &, Defaults, Overloading & C(x,R)', target: 'Read Module 7 -> Drill all Function Traces (comma-return, value vs ref, boxVolume, addBonus) -> Memorize Calculate(x,R) & findLargest Blueprints.', moduleId: 'functions' as const },
  { phase: 'Sprint 4 (30 min)', title: 'Midterm Killer Traps (Operators, Short-Circuit & Switch)', target: 'Run Output Trace Dojo on Modules 2 & 3 -> Master short-circuit &&/||, 4>x>2, switch fall-through, and Blitz Drills on Valid/Invalid & Rewrites.', moduleId: 'operators' as const },
  { phase: 'Sprint 5 (60 min)', title: 'Timed Mock Final Exam + Weakness Autopsy', target: 'Take Mock Final #1 under 60-minute timer -> Immediately re-drill every missed item using the "Weak Only" filter until Readiness hits 90%+!', moduleId: 'functions' as const },
];
