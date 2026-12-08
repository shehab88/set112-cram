import { CodeBlueprint } from '../types';

export const CODE_BLUEPRINTS: CodeBlueprint[] = [
  {
    id: 'bp-2d-diagonals',
    moduleId: 'arrays2d',
    title: '2D Matrix: Main/Above/Below Diagonals, 1st & Last Row, Row Averages',
    source: 'Lec 10 Arrays (p.46 Final Assignment)',
    probability: 'VERY HIGH',
    problemStatement:
      'Given an N×N 2D integer matrix, compute and print: (1) sum of the main diagonal, (2) sum above main diagonal, (3) sum below main diagonal, (4) sum of 1st and last row, and (5) average of each row.',
    recipeSteps: [
      'Loop r = 0..N-1 and c = 0..N-1: if (r == c) mainSum, else if (r < c) aboveSum, else belowSum.',
      'For 1st & last row: single loop c = 0..N-1 adding m[0][c] + m[N - 1][c].',
      'For average of each row: reset double rowSum = 0 INSIDE outer r loop, sum across c, divide by N.',
    ],
    templateCode: `const int N = 4;
int m[N][N]; // assume already filled
int mainDiag = 0, aboveDiag = 0, belowDiag = 0, firstLast = 0;

for (int r = 0; r < N; r++) {
    for (int c = 0; c < N; c++) {
        if ({{b1}}) mainDiag += m[r][c];
        else if ({{b2}}) aboveDiag += m[r][c];
        else belowDiag += m[r][c];
    }
}
for (int c = 0; c < N; c++)
    firstLast += {{b3}} + {{b4}};

for (int r = 0; r < N; r++) {
    double rowSum = {{b5}};
    for (int c = 0; c < N; c++) rowSum += m[r][c];
    cout << "Row " << r << " avg = " << rowSum / N << endl;
}`,
    blanks: [
      { id: 'b1', answer: 'r == c', accepted: ['r==c', 'c == r', 'c==r'], hint: 'Main diagonal index condition' },
      { id: 'b2', answer: 'r < c', accepted: ['r<c', 'c > r', 'c>r'], hint: 'Above main diagonal condition' },
      { id: 'b3', answer: 'm[0][c]', accepted: ['m[0][c]'], hint: 'First row element at column c' },
      { id: 'b4', answer: 'm[N - 1][c]', accepted: ['m[N-1][c]', 'm[3][c]'], hint: 'Last row element at column c' },
      { id: 'b5', answer: '0', accepted: ['0', '0.0'], hint: 'Reset row accumulator before inner loop' },
    ],
    fullCode: `#include <iostream>
using namespace std;

int main() {
    const int N = 4;
    int m[N][N];
    for (int r = 0; r < N; r++)
        for (int c = 0; c < N; c++)
            cin >> m[r][c];

    int mainDiag = 0, aboveDiag = 0, belowDiag = 0, firstLast = 0;

    for (int r = 0; r < N; r++) {
        for (int c = 0; c < N; c++) {
            if (r == c)       mainDiag += m[r][c];
            else if (r < c)   aboveDiag += m[r][c];
            else              belowDiag += m[r][c];
        }
    }

    for (int c = 0; c < N; c++)
        firstLast += m[0][c] + m[N - 1][c];

    cout << "Main diagonal = " << mainDiag << endl;
    cout << "Above diagonal = " << aboveDiag << endl;
    cout << "Below diagonal = " << belowDiag << endl;
    cout << "1st + Last row = " << firstLast << endl;

    for (int r = 0; r < N; r++) {
        double rowSum = 0;
        for (int c = 0; c < N; c++)
            rowSum += m[r][c];
        cout << "Row " << r + 1 << " average = " << rowSum / N << endl;
    }
    return 0;
}`,
    sampleIO: `Matrix 3x3 {{1,2,3},{4,5,6},{7,8,9}} ->
Main = 15, Above = 11, Below = 19, 1st+Last = 30
Row averages: 2, 5, 8`,
    gradingChecklist: [
      'Initialize all sum variables to 0 before loops',
      'Use r == c (main), r < c (above), r > c (below)',
      'Reset rowSum = 0 INSIDE the outer r loop (not outside!)',
      'Use double for rowSum so rowSum / N keeps decimal precision',
    ],
  },
  {
    id: 'bp-func-comb',
    moduleId: 'functions',
    title: 'Combinations C(x, R) = x! / (R! * (x - R)!) Using Functions',
    source: 'Lec 10 Functions (p.28 Assignment)',
    probability: 'VERY HIGH',
    problemStatement:
      'Write a C++ program that calls a function Calculate(x, R) to compute the combination formula C(x, R) = x! / (R! * (x - R)!).',
    recipeSteps: [
      'Write a helper function long long factorial(int n) initializing f = 1 and multiplying i = 1..n.',
      'Write long long Calculate(int x, int R) returning factorial(x) / (factorial(R) * factorial(x - R)).',
      'In main(), read x and R, validate R >= 0 && R <= x, and print Calculate(x, R).',
    ],
    templateCode: `long long factorial(int n) {
    long long f = {{b1}};
    for (int i = 1; i <= n; i++)
        f {{b2}} i;
    return f;
}

long long Calculate(int x, int R) {
    return {{b3}} / (factorial(R) * {{b4}});
}`,
    blanks: [
      { id: 'b1', answer: '1', accepted: ['1'], hint: 'Multiplicative identity (never 0!)' },
      { id: 'b2', answer: '*=', accepted: ['*='], hint: 'Multiply f by i' },
      { id: 'b3', answer: 'factorial(x)', accepted: ['factorial(x)'], hint: 'Numerator x!' },
      { id: 'b4', answer: 'factorial(x - R)', accepted: ['factorial(x-R)', 'factorial(x - R)'], hint: 'Second denominator factor (x-R)!' },
    ],
    fullCode: `#include <iostream>
using namespace std;

long long factorial(int n) {
    long long f = 1;
    for (int i = 1; i <= n; i++)
        f *= i;
    return f;
}

long long Calculate(int x, int R) {
    return factorial(x) / (factorial(R) * factorial(x - R));
}

int main() {
    int x, R;
    cout << "Enter x and R: ";
    cin >> x >> R;
    if (R < 0 || R > x)
        cout << "Invalid input!" << endl;
    else
        cout << "C(" << x << ", " << R << ") = " << Calculate(x, R) << endl;
    return 0;
}`,
    sampleIO: `Enter x and R: 5 2
C(5, 2) = 10`,
    gradingChecklist: [
      'Use long long for factorial to avoid int overflow past 12!',
      'Initialize f = 1 (so 0! correctly returns 1)',
      'Parenthesize the ENTIRE denominator: (factorial(R) * factorial(x - R))',
      'Include prototype above main() if functions are defined below main()',
    ],
  },
  {
    id: 'bp-taylor-sin',
    moduleId: 'loops',
    title: 'Taylor Series sin(x) = x - x^3/3! + x^5/5! - ...',
    source: 'Sheet 3 Q4, Lec 9 Model Answer & Lec 10 Functions (p.29)',
    probability: 'VERY HIGH',
    problemStatement:
      'Write a C++ program (with <cmath> or helper functions) to evaluate sin(x) = sum_{i=0..n-1} (-1)^i * x^(2i+1) / (2i+1)! for a given x (e.g. x = pi/6).',
    recipeSteps: [
      'Include <cmath> for pow(x, p). Track alternating sign with bool sign = true (or int sign = 1; sign = -sign;).',
      'Loop odd exponents p = 1, 3, 5, 7, 9 (p += 2). Inside, compute double fact = 1 for 1..p.',
      'Add or subtract pow(x, p) / fact depending on sign, then flip sign = !sign.',
    ],
    templateCode: `#include <iostream>
#include <cmath>
using namespace std;

int main() {
    double sum = 0, x = 3.14159 / 6;
    bool sign = true;
    for (int p = 1; p <= 11; p {{b1}}) {
        double fact = {{b2}};
        for (int j = 1; j <= p; j++)
            fact *= j;
        if (sign) sum += {{b3}} / fact;
        else      sum -= pow(x, p) / fact;
        sign = {{b4}};
    }
    cout << "sin(x) = " << sum << endl;
    return 0;
}`,
    blanks: [
      { id: 'b1', answer: '+= 2', accepted: ['+=2', '+= 2'], hint: 'Step through odd powers 1, 3, 5, ...' },
      { id: 'b2', answer: '1', accepted: ['1', '1.0'], hint: 'Reset factorial to 1 each term!' },
      { id: 'b3', answer: 'pow(x, p)', accepted: ['pow(x,p)', 'pow(x, p)'], hint: 'x raised to power p using <cmath>' },
      { id: 'b4', answer: '!sign', accepted: ['!sign'], hint: 'Toggle + and - every iteration' },
    ],
    fullCode: `#include <iostream>
#include <cmath>
using namespace std;

double factorial(int n) {
    double f = 1;
    for (int i = 1; i <= n; i++) f *= i;
    return f;
}

int main() {
    double x, sum = 0;
    int terms;
    cout << "Enter x (radians) and number of terms: ";
    cin >> x >> terms;

    int sign = 1;
    for (int i = 0; i < terms; i++) {
        int power = 2 * i + 1;
        sum += sign * pow(x, power) / factorial(power);
        sign = -sign;
    }
    cout << "sin(x) = " << sum << endl;
    return 0;
}`,
    sampleIO: `x = 3.14159 / 6 (0.5236), terms = 5
sin(x) = 0.5`,
    gradingChecklist: [
      'Must #include <cmath> for pow()',
      'Reset fact = 1 INSIDE the outer loop for every term',
      'Use double for sum and fact so division is floating-point and handles large factorials',
      'Toggle sign each iteration (sign = !sign or sign = -sign)',
    ],
  },
  {
    id: 'bp-series-sum',
    moduleId: 'loops',
    title: 'Series Summations: (2i - 1) / i^2 and Harmonic 1 + 1/2 + ... + 1/n',
    source: 'Sheet 3 (Loops) Q3 & Lec 9 Model Answer',
    probability: 'VERY HIGH',
    problemStatement:
      'Write a program to read n and calculate the series 1 + 3/2^2 + 5/3^2 + ... + (2n - 1)/n^2 (and similarly 1 + 1/2 + ... + 1/n or 1/A + 1/(A+B) + ... + 1/(A+NB)).',
    recipeSteps: [
      'Declare double sum = 0; and read int n.',
      'Loop with double i = 1; i <= n; i++ (making i double automatically prevents integer division!).',
      'Accumulate sum += (2 * i - 1) / (i * i); and print sum.',
    ],
    templateCode: `double sum = {{b1}};
int n;
cin >> n;
for ({{b2}} i = 1; i <= n; i++) {
    sum += {{b3}} / {{b4}};
}
cout << "Sum = " << sum << endl;`,
    blanks: [
      { id: 'b1', answer: '0', accepted: ['0', '0.0'], hint: 'Initialize accumulator' },
      { id: 'b2', answer: 'double', accepted: ['double', 'float'], hint: 'Floating-point loop var prevents integer division!' },
      { id: 'b3', answer: '(2 * i - 1)', accepted: ['(2*i-1)', '(2 * i - 1)', '(2*i - 1)'], hint: 'Numerator formula for term i' },
      { id: 'b4', answer: '(i * i)', accepted: ['(i*i)', '(i * i)', 'pow(i, 2)', 'pow(i,2)'], hint: 'Denominator i squared' },
    ],
    fullCode: `#include <iostream>
using namespace std;

int main() {
    double sum = 0;
    int n;
    cout << "Enter n: ";
    cin >> n;
    for (double i = 1; i <= n; i++) {
        sum += (2 * i - 1) / (i * i);
    }
    cout << "Sum = " << sum << endl;
    return 0;
}`,
    sampleIO: `Enter n: 3
Sum = 2.30556   // 1 + 3/4 + 5/9`,
    gradingChecklist: [
      'NEVER write (2*i - 1) / (i * i) with int i without casting to double!',
      'Parenthesize BOTH numerator and denominator properly',
      'Check term i=1: (2*1 - 1)/(1*1) = 1/1 = 1 (matches first term!)',
    ],
  },
  {
    id: 'bp-sentinel-scores',
    moduleId: 'loops',
    title: 'Sentinel Loop: Exam Scores Average, Max & Min',
    source: 'Sheet 3 Q7 & Lec 9 Model Answer',
    probability: 'HIGH',
    problemStatement:
      'Read a collection of exam scores (1 to 100) until the user enters -1. Compute and print the average, maximum, and minimum scores.',
    recipeSteps: [
      'Initialize sum = 0, counter = 0, maxScore = 0 (or -1), minScore = 100 (or 101).',
      'Loop while (true): read score; if (score == -1) break;.',
      'Update maxScore and minScore with TWO SEPARATE if statements (NOT else if!), add to sum, increment counter.',
      'After loop, guard if (counter > 0) before printing sum / counter to prevent divide-by-zero!',
    ],
    templateCode: `double sum = 0, maxScore = 0, minScore = {{b1}}, score;
int counter = 0;
while (true) {
    cin >> score;
    if (score == -1) {{b2}};
    if (score > maxScore) maxScore = score;
    {{b3}} (score < minScore) minScore = score;
    sum += score;
    counter++;
}
if (counter > 0)
    cout << "Avg = " << {{b4}} << " Max = " << maxScore << " Min = " << minScore;`,
    blanks: [
      { id: 'b1', answer: '100', accepted: ['100', '101'], hint: 'Upper bound of valid scores 1..100' },
      { id: 'b2', answer: 'break', accepted: ['break'], hint: 'Exit loop immediately on sentinel -1' },
      { id: 'b3', answer: 'if', accepted: ['if'], hint: 'MUST be independent if (not else if!)' },
      { id: 'b4', answer: 'sum / counter', accepted: ['sum/counter', 'sum / counter'], hint: 'Average formula' },
    ],
    fullCode: `#include <iostream>
using namespace std;

int main() {
    double sum = 0, maxScore = 0, minScore = 100, score;
    int counter = 0;

    cout << "Enter scores (1-100), or -1 to stop:" << endl;
    while (true) {
        cin >> score;
        if (score == -1) break;
        if (score > maxScore) maxScore = score;
        if (score < minScore) minScore = score;
        sum += score;
        counter++;
    }

    if (counter > 0) {
        cout << "Average = " << sum / counter << endl;
        cout << "Maximum = " << maxScore << endl;
        cout << "Minimum = " << minScore << endl;
    }
    return 0;
}`,
    sampleIO: `Input: 80 95 60 -1
Average = 78.3333, Maximum = 95, Minimum = 60`,
    gradingChecklist: [
      'Check if (score == -1) break; BEFORE adding score to sum or updating minScore!',
      'Use TWO independent ifs for max and min (never else if!)',
      'Guard if (counter > 0) before dividing by counter',
    ],
  },
  {
    id: 'bp-diamond',
    moduleId: 'loops',
    title: 'Diamond Star Pattern (Nested Loops)',
    source: 'Sheet 3 (Loops) Q10',
    probability: 'HIGH',
    problemStatement:
      'Write a C++ program using nested loops to print a 7-row diamond pattern (1, 3, 5, 7, 5, 3, 1 stars centered with spaces).',
    recipeSteps: [
      'Split into 2 halves: Top half rows i = 1..4 (expanding) and Bottom half rows i = 3 down to 1 (shrinking).',
      'For ANY row i (with n = 4): print (n - i) leading spaces, then print (2 * i - 1) stars.',
      'Print endl at the end of each row.',
    ],
    templateCode: `int n = 4; // half-height (4 rows top + 3 rows bottom = 7 rows)
// Top half (i = 1, 2, 3, 4)
for (int i = 1; i <= n; i++) {
    for (int s = 1; s <= {{b1}}; s++) cout << " ";
    for (int k = 1; k <= {{b2}}; k++) cout << "*";
    cout << endl;
}
// Bottom half (i = 3, 2, 1)
for (int i = {{b3}}; i >= 1; i--) {
    for (int s = 1; s <= n - i; s++) cout << " ";
    for (int k = 1; k <= 2 * i - 1; k++) cout << "*";
    cout << endl;
}`,
    blanks: [
      { id: 'b1', answer: 'n - i', accepted: ['n-i', 'n - i'], hint: 'Spaces shrink from 3 down to 0' },
      { id: 'b2', answer: '2 * i - 1', accepted: ['2*i-1', '2 * i - 1', '2*i - 1'], hint: 'Odd star counts: 1, 3, 5, 7' },
      { id: 'b3', answer: 'n - 1', accepted: ['n-1', 'n - 1', '3'], hint: 'Start one row below middle so middle row is not duplicated' },
    ],
    fullCode: `#include <iostream>
using namespace std;

int main() {
    int n = 4;
    for (int i = 1; i <= n; i++) {
        for (int s = 1; s <= n - i; s++) cout << " ";
        for (int k = 1; k <= 2 * i - 1; k++) cout << "*";
        cout << endl;
    }
    for (int i = n - 1; i >= 1; i--) {
        for (int s = 1; s <= n - i; s++) cout << " ";
        for (int k = 1; k <= 2 * i - 1; k++) cout << "*";
        cout << endl;
    }
    return 0;
}`,
    sampleIO: `   *
  ***
 *****
*******
 *****
  ***
   *`,
    gradingChecklist: [
      'Spaces formula: n - i',
      'Stars formula: 2 * i - 1 (gives 1, 3, 5, 7)',
      'Bottom loop starts at n - 1 (not n!) to avoid repeating the middle line',
    ],
  },
  {
    id: 'bp-population',
    moduleId: 'loops',
    title: 'Population Growth Loop (Country A Exceeds Country B)',
    source: 'Sheet 3 (Loops) Q9a',
    probability: 'HIGH',
    problemStatement:
      'Country A has 52M people growing at 6%/year; Country B has 85M growing at 4%/year. Print populations each year until A exceeds B, and print total years N.',
    recipeSteps: [
      'Use double popA = 52.0, popB = 85.0; int years = 0;.',
      'Loop while (popA <= popB): update popA *= 1.06; popB *= 1.04; years++; and print.',
      'After loop exits, print years.',
    ],
    templateCode: `double popA = 52.0, popB = 85.0;
int years = 0;
while ({{b1}}) {
    popA = popA * {{b2}};
    popB = popB * {{b3}};
    years++;
    cout << "Year " << years << ": A=" << popA << "M, B=" << popB << "M" << endl;
}
cout << "Years needed = " << years << endl;`,
    blanks: [
      { id: 'b1', answer: 'popA <= popB', accepted: ['popA<=popB', 'popA <= popB', 'popA < popB'], hint: 'Keep going until A exceeds B' },
      { id: 'b2', answer: '1.06', accepted: ['1.06', '(1 + 0.06)'], hint: '6% annual growth multiplier' },
      { id: 'b3', answer: '1.04', accepted: ['1.04', '(1 + 0.04)'], hint: '4% annual growth multiplier' },
    ],
    fullCode: `#include <iostream>
using namespace std;

int main() {
    double popA = 52.0, popB = 85.0;
    int years = 0;
    while (popA <= popB) {
        popA *= 1.06;
        popB *= 1.04;
        years++;
        cout << "Year " << years << ": A = " << popA << "M, B = " << popB << "M" << endl;
    }
    cout << "Years needed: " << years << endl;
    return 0;
}`,
    sampleIO: `...
Year 26: A = 236.57M, B = 235.66M
Years needed: 26`,
    gradingChecklist: [
      'Use double (NOT int!) for populations so percentage growth is not truncated',
      'Condition is popA <= popB ("until A exceeds B")',
      'Increment years inside the loop',
    ],
  },
  {
    id: 'bp-1d-search-rev',
    moduleId: 'arrays1d',
    title: '1D Array Swiss-Army Knife: Max, Min, Linear Search & Reverse Print',
    source: 'Lab 7 (Solutions 1–3) & Lec 10 Arrays',
    probability: 'VERY HIGH',
    problemStatement:
      'Read N integers into an array, find the maximum value and its index, search for a target x (printing first index or -1), and print the array in reverse order.',
    recipeSteps: [
      'Read with for (int i = 0; i < N; i++) cin >> a[i];.',
      'Max + index: initialize maxIdx = 0; loop i = 1..N-1; if (a[i] > a[maxIdx]) maxIdx = i;.',
      'Linear search: pos = -1; loop 0..N-1; if (a[i] == x) { pos = i; break; }.',
      'Reverse print: for (int i = N - 1; i >= 0; i--) cout << a[i] << " ";.',
    ],
    templateCode: `const int N = 8;
int a[N], x, pos = {{b1}};
for (int i = 0; i < N; i++) cin >> a[i];

int maxIdx = 0;
for (int i = 1; i < N; i++)
    if (a[i] > a[maxIdx]) maxIdx = {{b2}};

cin >> x;
for (int i = 0; i < N; i++) {
    if (a[i] == x) { pos = i; {{b3}}; }
}
for (int i = {{b4}}; i >= 0; i--)
    cout << a[i] << " ";`,
    blanks: [
      { id: 'b1', answer: '-1', accepted: ['-1'], hint: 'Sentinel value meaning "not found"' },
      { id: 'b2', answer: 'i', accepted: ['i'], hint: 'Store the index of the new maximum' },
      { id: 'b3', answer: 'break', accepted: ['break'], hint: 'Stop at the FIRST match' },
      { id: 'b4', answer: 'N - 1', accepted: ['N-1', 'N - 1', '7'], hint: 'Last valid index of an N-element array' },
    ],
    fullCode: `#include <iostream>
using namespace std;

int main() {
    const int N = 8;
    int a[N], x, pos = -1;
    for (int i = 0; i < N; i++) cin >> a[i];

    int maxIdx = 0;
    for (int i = 1; i < N; i++)
        if (a[i] > a[maxIdx]) maxIdx = i;

    cout << "Max = " << a[maxIdx] << " at index " << maxIdx << endl;

    cin >> x;
    for (int i = 0; i < N; i++) {
        if (a[i] == x) { pos = i; break; }
    }
    cout << "Search index = " << pos << endl;

    for (int i = N - 1; i >= 0; i--)
        cout << a[i] << " ";
    cout << endl;
    return 0;
}`,
    sampleIO: `Array: 4 9 2 7 9 1 5 3, x = 9
Max = 9 at index 1 | Search index = 1
Reversed: 3 5 1 9 7 2 9 4`,
    gradingChecklist: [
      'Loop bounds: i < N (NEVER i <= N!)',
      'Initialize max from a[0] (not 0!)',
      'Initialize pos = -1 and use break; for first occurrence',
      'Reverse loop starts at N - 1 and runs while i >= 0',
    ],
  },
  {
    id: 'bp-1d-evenodd-idx',
    moduleId: 'arrays1d',
    title: '1D Array: Average of Even-Index vs Odd-Index Elements',
    source: 'Lec 10 Arrays (p.23–24)',
    probability: 'HIGH',
    problemStatement:
      'Read n integers into a 1D array, then calculate and print the average of elements at even indices (0, 2, 4, ...) and odd indices (1, 3, 5, ...).',
    recipeSteps: [
      'Read n and fill x[0..n-1].',
      'Even indices: loop i = 0; i < n; i += 2 -> add x[i] to sumEven, increment evenCount.',
      'Odd indices: loop i = 1; i < n; i += 2 -> add x[i] to sumOdd, increment oddCount.',
      'Compute averages with double (guarding count > 0).',
    ],
    templateCode: `double sumEven = 0, sumOdd = 0;
int evenCount = 0, oddCount = 0;
for (int i = {{b1}}; i < n; i += 2) {
    sumEven += x[i];
    evenCount++;
}
for (int i = {{b2}}; i < n; i += 2) {
    sumOdd += x[i];
    oddCount++;
}
cout << "Even-idx avg = " << (evenCount > 0 ? {{b3}} : 0) << endl;
cout << "Odd-idx avg = " << (oddCount > 0 ? sumOdd / oddCount : 0) << endl;`,
    blanks: [
      { id: 'b1', answer: '0', accepted: ['0'], hint: 'First even index' },
      { id: 'b2', answer: '1', accepted: ['1'], hint: 'First odd index' },
      { id: 'b3', answer: 'sumEven / evenCount', accepted: ['sumEven/evenCount', 'sumEven / evenCount'], hint: 'Average of even-indexed elements' },
    ],
    fullCode: `#include <iostream>
using namespace std;

int main() {
    int x[1000], n, evenCount = 0, oddCount = 0;
    double sumEven = 0, sumOdd = 0;
    cout << "Enter n: ";
    cin >> n;
    for (int i = 0; i < n; i++) cin >> x[i];

    for (int i = 0; i < n; i += 2) {
        sumEven += x[i];
        evenCount++;
    }
    for (int i = 1; i < n; i += 2) {
        sumOdd += x[i];
        oddCount++;
    }
    cout << "Even-index avg = " << (evenCount > 0 ? sumEven / evenCount : 0) << endl;
    cout << "Odd-index avg = " << (oddCount > 0 ? sumOdd / oddCount : 0) << endl;
    return 0;
}`,
    sampleIO: `n = 5, x = {10, 20, 30, 40, 50}
Even-index (10,30,50) avg = 30 | Odd-index (20,40) avg = 30`,
    gradingChecklist: [
      'Distinguish even INDEX (i % 2 == 0) vs even VALUE (x[i] % 2 == 0)!',
      'Use double for sumEven/sumOdd so division keeps decimals',
      'Guard against n = 1 (oddCount == 0 -> avoid divide-by-zero)',
    ],
  },
  {
    id: 'bp-2d-id-qty',
    moduleId: 'arrays2d',
    title: '2D Table [100][2]: Find Item ID with Maximum Quantity',
    source: 'Lec 10 Arrays (p.45)',
    probability: 'HIGH',
    problemStatement:
      '100 items each have an ID and quantity stored in a 2D array items[100][2] (col 0 = ID, col 1 = quantity). Print the ID that has the maximum quantity.',
    recipeSteps: [
      'Declare int items[100][2]; and read items[i][0] >> items[i][1] for i = 0..99.',
      'Initialize maxQty = items[0][1]; and maxId = items[0][0];.',
      'Loop i = 1..99: if (items[i][1] > maxQty), update BOTH maxQty AND maxId!',
    ],
    templateCode: `int items[100][2];
for (int i = 0; i < 100; i++)
    cin >> items[i][0] >> items[i][1];

int maxQty = {{b1}};
int maxId  = {{b2}};
for (int i = 1; i < 100; i++) {
    if (items[i][1] > maxQty) {
        maxQty = items[i][1];
        maxId  = {{b3}};
    }
}
cout << "ID with max qty: " << maxId << " (" << maxQty << ")";`,
    blanks: [
      { id: 'b1', answer: 'items[0][1]', accepted: ['items[0][1]'], hint: 'First item quantity (col 1)' },
      { id: 'b2', answer: 'items[0][0]', accepted: ['items[0][0]'], hint: 'First item ID (col 0)' },
      { id: 'b3', answer: 'items[i][0]', accepted: ['items[i][0]'], hint: 'Matching ID for row i' },
    ],
    fullCode: `#include <iostream>
using namespace std;

int main() {
    int items[100][2];
    for (int i = 0; i < 100; i++) {
        cout << "Enter ID and quantity: ";
        cin >> items[i][0] >> items[i][1];
    }
    int maxQty = items[0][1];
    int maxId  = items[0][0];
    for (int i = 1; i < 100; i++) {
        if (items[i][1] > maxQty) {
            maxQty = items[i][1];
            maxId  = items[i][0];
        }
    }
    cout << "Item ID with max quantity = " << maxId << endl;
    cout << "Max quantity = " << maxQty << endl;
    return 0;
}`,
    sampleIO: `Items: (101, 50), (102, 90), (103, 40)
Item ID with max quantity = 102, Max quantity = 90`,
    gradingChecklist: [
      'Column 0 = ID, Column 1 = quantity — never mix them up',
      'Always update BOTH maxQty and maxId inside the if block',
    ],
  },
  {
    id: 'bp-func-array',
    moduleId: 'functions',
    title: 'Function Receiving an Array + Reference Swap & Overloading',
    source: 'Lec 10 Functions (p.27) & Lab 8 (Slides 19, 23)',
    probability: 'VERY HIGH',
    problemStatement:
      'Write: (1) double findLargest(double arr[], int size), (2) void swapNums(int& a, int& b), and (3) overloaded area() functions for square (1 arg) and rectangle (2 args).',
    recipeSteps: [
      'Array param syntax: double arr[], int size. Call with array name ONLY: findLargest(nums, 10).',
      'Reference swap MUST use & on BOTH params: void swapNums(int& a, int& b).',
      'Overload area() with different parameter counts: float area(float s) and float area(float l, float w).',
    ],
    templateCode: `double findLargest({{b1}}, int size) {
    double mx = arr[0];
    for (int i = 1; i < size; i++)
        if (arr[i] > mx) mx = arr[i];
    return mx;
}
void swapNums({{b2}}, {{b3}}) {
    int temp = a; a = b; b = temp;
}
float area(float side) { return side * side; }
float area(float len, float wid) { return {{b4}}; }`,
    blanks: [
      { id: 'b1', answer: 'double arr[]', accepted: ['double arr[]', 'double arr []'], hint: '1D double array parameter syntax' },
      { id: 'b2', answer: 'int& a', accepted: ['int& a', 'int &a', 'int & a'], hint: 'First pass-by-reference param' },
      { id: 'b3', answer: 'int& b', accepted: ['int& b', 'int &b', 'int & b'], hint: 'Second pass-by-reference param' },
      { id: 'b4', answer: 'len * wid', accepted: ['len*wid', 'len * wid', 'wid * len'], hint: 'Rectangle area formula' },
    ],
    fullCode: `#include <iostream>
using namespace std;

double findLargest(double arr[], int size);
void swapNums(int& a, int& b);
float area(float side);
float area(float len, float wid);

int main() {
    double nums[5] = {12.5, 40.2, 7.1, 88.9, 15.0};
    cout << "Largest = " << findLargest(nums, 5) << endl;

    int x = 3, y = 8;
    swapNums(x, y);
    cout << "Swapped: " << x << " " << y << endl;

    cout << "Square: " << area(5.0f) << ", Rect: " << area(4.0f, 6.0f) << endl;
    return 0;
}

double findLargest(double arr[], int size) {
    double mx = arr[0];
    for (int i = 1; i < size; i++)
        if (arr[i] > mx) mx = arr[i];
    return mx;
}
void swapNums(int& a, int& b) {
    int temp = a; a = b; b = temp;
}
float area(float side) { return side * side; }
float area(float len, float wid) { return len * wid; }`,
    sampleIO: `Largest = 88.9
Swapped: 8 3
Square: 25, Rect: 24`,
    gradingChecklist: [
      'Pass array by name only at call site: findLargest(nums, 5)',
      'Always include & for swap parameters',
      'Prototypes above main() must end with semicolons',
    ],
  },
  {
    id: 'bp-sort-3',
    moduleId: 'selection',
    title: 'Sort 3 Integers In-Place (num1 <= num2 <= num3)',
    source: 'Midterm Q4 Model Answer (8 Marks)',
    probability: 'CLASSIC',
    problemStatement:
      'Read 3 integers into num1, num2, num3 and sort the variables themselves so that num1 <= num2 <= num3.',
    recipeSteps: [
      'Swap (num1, num2) if num1 > num2.',
      'Swap (num2, num3) if num2 > num3 (now the largest number is guaranteed in num3!).',
      'Swap (num1, num2) AGAIN if num1 > num2 (orders the first two!). Only 3 simple ifs instead of 6 messy branches!',
    ],
    templateCode: `if (num1 > num2) { int t = num1; num1 = num2; num2 = t; }
if ({{b1}}) { int t = num2; num2 = num3; num3 = t; }
if ({{b2}}) { int t = num1; num1 = num2; num2 = t; }
cout << num1 << " <= " << num2 << " <= " << num3;`,
    blanks: [
      { id: 'b1', answer: 'num2 > num3', accepted: ['num2>num3', 'num2 > num3'], hint: 'Push the largest value into num3' },
      { id: 'b2', answer: 'num1 > num2', accepted: ['num1>num2', 'num1 > num2'], hint: 'Re-order the first two after swap #2' },
    ],
    fullCode: `#include <iostream>
using namespace std;

int main() {
    int num1, num2, num3;
    cout << "Enter three integers: ";
    cin >> num1 >> num2 >> num3;

    if (num1 > num2) { int temp = num1; num1 = num2; num2 = temp; }
    if (num2 > num3) { int temp = num2; num2 = num3; num3 = temp; }
    if (num1 > num2) { int temp = num1; num1 = num2; num2 = temp; }

    cout << num1 << " <= " << num2 << " <= " << num3 << endl;
    return 0;
}`,
    sampleIO: `Input: 9 2 5
Output: 2 <= 5 <= 9`,
    gradingChecklist: [
      '3-swap trick is far cleaner & less error-prone than 6 else-if branches',
      'Don’t forget the 3rd if (num1 > num2) — needed when smallest number started in num3!',
    ],
  },
  {
    id: 'bp-leap-right-tri',
    moduleId: 'selection',
    title: 'Leap Year & Right Triangle Validation',
    source: 'Lab 4 Assignment & Programming Sheet 3 (p.10)',
    probability: 'CLASSIC',
    problemStatement:
      '(A) Check if a year is a leap year: divisible by 4 and NOT 100, OR divisible by 400. (B) Given 3 triangle sides a, b, c, check if it is a right triangle.',
    recipeSteps: [
      'Leap year condition: (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0).',
      'Right triangle: check ALL 3 possible hypotenuses with ||: a*a+b*b==c*c || a*a+c*c==b*b || b*b+c*c==a*a.',
    ],
    templateCode: `// (A) Leap year:
if ((year % 4 == 0 && {{b1}}) || {{b2}})
    cout << "Leap year" << endl;

// (B) Right triangle (sides a, b, c):
if (a*a + b*b == c*c || {{b3}} || b*b + c*c == a*a)
    cout << "Right triangle" << endl;`,
    blanks: [
      { id: 'b1', answer: 'year % 100 != 0', accepted: ['year%100!=0', 'year % 100 != 0'], hint: 'Not divisible by 100' },
      { id: 'b2', answer: 'year % 400 == 0', accepted: ['year%400==0', 'year % 400 == 0'], hint: 'OR divisible by 400' },
      { id: 'b3', answer: 'a*a + c*c == b*b', accepted: ['a*a+c*c==b*b', 'a*a + c*c == b*b', 'c*c + a*a == b*b'], hint: 'Case where b is the hypotenuse' },
    ],
    fullCode: `#include <iostream>
using namespace std;

int main() {
    int year;
    cin >> year;
    if ((year % 4 == 0 && year % 100 != 0) || (year % 400 == 0))
        cout << "Leap year" << endl;
    else
        cout << "Not a leap year" << endl;

    double a, b, c;
    cin >> a >> b >> c;
    if (a*a + b*b == c*c || a*a + c*c == b*b || b*b + c*c == a*a)
        cout << "Right triangle" << endl;
    else
        cout << "Not a right triangle" << endl;
    return 0;
}`,
    sampleIO: `2000 -> Leap year | 1900 -> Not a leap year
3 4 5 -> Right triangle`,
    gradingChecklist: [
      'Remember 1900 is NOT leap, 2000 IS leap!',
      'Check all 3 sides as potential hypotenuse (user may not enter largest side last!)',
    ],
  },
];
