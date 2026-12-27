// Standalone reading courses. They do not create graded attempts or XP.
export const introductions = [
  {
    key: "c",
    symbol: "c",
    name: "C",
    color: "#82ceff",
    summary: "Work with numbers, loops and arrays in C.",
    lessons: [
      {
        title: "Print a number",
        text: "A C program starts in main. Include stdio.h to use printf. The %d marker prints an integer in decimal form.",
        code: '#include <stdio.h>\n\nint main(void) {\n  int points = 7;\n  printf("%d", points);\n  return 0;\n}',
        output: "7",
        why: "The value of points replaces %d. The return value tells the system that the program finished successfully.",
      },
      {
        title: "Repeat a calculation",
        text: "This loop starts at 1 and adds one to i after each visit. The condition is checked before each visit.",
        code: '#include <stdio.h>\n\nint main(void) {\n  int total = 0;\n  for (int i = 1; i <= 3; i++) {\n    total += i;\n  }\n  printf("%d", total);\n}',
        output: "6",
        why: "The loop adds 1, then 2, then 3. When i reaches 4 the condition is false.",
      },
      {
        title: "Read an array",
        text: "An array stores values of the same type together. Count from zero to select an element. For three items the valid indexes are 0, 1 and 2.",
        code: '#include <stdio.h>\n\nint main(void) {\n  int scores[] = {4, 8, 6};\n  printf("%d", scores[1]);\n}',
        output: "8",
        why: "Index 1 selects the second score. Reading beyond the last item is unsafe in C.",
      },
      {
        title: "Pass a pointer",
        text: "Define addPoint before main. The & operator takes an address. Inside the function, *score accesses the integer at that address.",
        code: '#include <stdio.h>\n\nvoid addPoint(int *score) {\n  (*score)++;\n}\n\nint main(void) {\n  int n = 8;\n  addPoint(&n);\n  printf("%d", n);\n}',
        output: "9",
        why: "The function changes n through its address. Passing a copy of n instead would leave n unchanged.",
      },
    ],
  },
  {
    key: "cpp",
    symbol: "cplusplus",
    name: "C++",
    color: "#599bff",
    summary: "Build a small score tracker with vectors and functions.",
    lessons: [
      {
        title: "Write to a stream",
        text: "Include iostream for console output. The insertion operator << sends each value to the output stream from left to right.",
        code: '#include <iostream>\n\nint main() {\n  int score = 12;\n  std::cout << "Score " << score;\n}',
        output: "Score 12",
        why: "The space at the end of the string separates the label from the number.",
      },
      {
        title: "Group scores",
        text: "Include vector to group integers in a single collection. Unlike a fixed array, a vector can grow.",
        code: "#include <iostream>\n#include <vector>\n\nint main() {\n  std::vector<int> scores{12, 5};\n  scores.push_back(8);\n  std::cout << scores.size();\n}",
        output: "3",
        why: "The vector begins with two items. push_back appends an item and size returns the new count.",
      },
      {
        title: "Visit each score",
        text: "Use a range-based loop to read each item once. The loop variable holds the current score.",
        code: "#include <iostream>\n#include <vector>\n\nint main() {\n  std::vector<int> scores{12, 5, 8};\n  int sum = 0;\n  for (int score : scores) {\n    sum += score;\n  }\n  std::cout << sum;\n}",
        output: "25",
        why: "The running total changes from 0 to 12 to 17 and finally to 25.",
      },
      {
        title: "Return a result",
        text: "Define a function before main. Its return type describes the result. Here both the input and output are integers.",
        code: "#include <iostream>\n\nint bonus(int score) {\n  return score + 2;\n}\n\nint main() {\n  std::cout << bonus(25);\n}",
        output: "27",
        why: "The call supplies 25 as score. The function returns 27 to the output stream.",
      },
    ],
  },
  {
    key: "python",
    symbol: "python",
    name: "Python",
    color: "#ffd45b",
    summary: "Turn a list of values into a reusable Python program.",
    lessons: [
      {
        title: "Store a value",
        text: "Assign a value to a name with =. Python works out the type from the value. Print the result of an expression to inspect it.",
        code: "price = 3\nquantity = 4\nprint(price * quantity)",
        output: "12",
        why: "Both values are integers. The multiplication happens before print displays the result.",
      },
      {
        title: "Choose a branch",
        text: "Use if and else to choose which code runs. A colon opens each block and indentation groups the lines inside it.",
        code: 'total = 12\nif total >= 10:\n    print("Discount")\nelse:\n    print("Full price")',
        output: "Discount",
        why: "Twelve meets the threshold, so only the first block runs.",
      },
      {
        title: "Loop over prices",
        text: "A list keeps items in order. Use a for loop to take one value at a time. The final print is outside the loop.",
        code: "prices = [3, 4, 5]\ntotal = 0\nfor price in prices:\n    total += price\nprint(total)",
        output: "12",
        why: "Each price is added once. Moving print inside the loop would show all three running totals.",
      },
      {
        title: "Reuse a function",
        text: "Define a function with def. Accept a list of prices, add them with sum and return the discounted total.",
        code: "def checkout(prices):\n    total = sum(prices)\n    if total >= 10:\n        return total - 2\n    return total\n\nprint(checkout([3, 4, 5]))",
        output: "10",
        why: "The total is 12. The first return subtracts 2 and ends the function.",
      },
    ],
  },
  {
    key: "react",
    symbol: "react",
    name: "React",
    color: "#61dafb",
    summary: "Build an interactive course list with JSX and state.",
    lessons: [
      {
        title: "Build a component",
        text: "React is a JavaScript library for building interfaces. Put this component in App.jsx in a React project. JSX lets you describe the heading the browser should display.",
        code: `export default function App() {
  const course = "React";
  return <h1>Learn {course}</h1>;
}`,
        output: "Learn React",
        why: "App returns a heading. The braces insert the value of course into its text.",
      },
      {
        title: "Pass a prop",
        text: "Use a prop to give a component an input. Course reads the title that App passes to it.",
        code: `function Course({ title }) {
  return <h2>{title}</h2>;
}

export default function App() {
  return <Course title="Rust" />;
}`,
        output: "Rust",
        why: "The title prop holds the string Rust. Changing the prop changes the heading without editing Course.",
      },
      {
        title: "Render a list",
        text: "Use map to turn an array into elements. Give each element a key that stays with the same item when the list changes.",
        code: `export default function App() {
  const names = ["React", "Rust", "PHP"];
  return (
    <p>
      {names.map(name => (
        <span key={name}>{name} </span>
      ))}
    </p>
  );
}`,
        output: "React Rust PHP",
        why: "Each name creates one span. These names are unique, so React can use them as keys.",
      },
      {
        title: "Update state",
        text: "Use useState to remember how many lessons you have finished. Predict what the button shows after two clicks.",
        code: `import { useState } from "react";

export default function App() {
  const [done, setDone] = useState(0);
  return (
    <button onClick={() => setDone(n => n + 1)}>
      Completed {done}
    </button>
  );
}`,
        output: "Completed 2",
        why: "The count starts at zero. Each click adds one to the previous value and React updates the button text.",
      },
    ],
  },
  {
    key: "rust",
    symbol: "rust",
    name: "Rust",
    color: "#ffab78",
    summary: "Track a score with variables, borrowing and loops.",
    lessons: [
      {
        title: "Print a score",
        text: "Rust starts this program in main. Use let to bind a value to a name and println! to print a line.",
        code: `fn main() {
    let score = 8;
    println!("Score {}", score);
}`,
        output: "Score 8",
        why: "The braces mark where println! inserts the value of score.",
      },
      {
        title: "Change a value",
        text: "Rust bindings are immutable by default. Add mut when the program needs to update a value.",
        code: `fn main() {
    let mut score = 8;
    score += 2;
    println!("{}", score);
}`,
        output: "10",
        why: "The += operator adds two and stores the result in score. Without mut, Rust rejects the assignment.",
      },
      {
        title: "Borrow a name",
        text: "Pass a shared reference so a function can read a string while main keeps ownership of it.",
        code: `fn points(name: &str) -> usize {
    name.chars().count()
}

fn main() {
    let name = String::from("Sok");
    let score = points(&name);
    println!("{} scored {}", name, score);
}`,
        output: "Sok scored 3",
        why: "The function counts the three characters in Sok. It only borrows the text, so main can still print the name.",
      },
      {
        title: "Count passing scores",
        text: "Loop through the scores and count every value that reaches the target, including the target itself.",
        code: `fn main() {
    let scores = [8, 5, 10, 7];
    let mut passed = 0;
    for score in scores {
        if score >= 7 {
            passed += 1;
        }
    }
    println!("{}", passed);
}`,
        output: "3",
        why: "The scores 8, 10 and 7 pass. Only 5 falls below the target.",
      },
    ],
  },
  {
    key: "php",
    symbol: "php",
    name: "PHP",
    color: "#afaaff",
    summary: "Build a lesson summary with arrays and functions.",
    lessons: [
      {
        title: "Display a course",
        text: "PHP variables begin with a dollar sign. Save the example as course.php and run php course.php to see the text.",
        code: `<?php
$course = "PHP";
echo "Learn $course";`,
        output: "Learn PHP",
        why: "PHP replaces $course with its value inside the double quotes. The echo statement sends the text to the output.",
      },
      {
        title: "Look up a value",
        text: "Use an associative array to store a course title and lesson count under named keys.",
        code: `<?php
$course = [
    "title" => "PHP",
    "lessons" => 4
];
echo $course["title"] . " has "
    . $course["lessons"] . " lessons";`,
        output: "PHP has 4 lessons",
        why: "The square brackets select values by key. Each dot joins the next part of the sentence.",
      },
      {
        title: "Count lessons",
        text: "Visit each course with foreach and add its lesson count to a running total.",
        code: `<?php
$counts = ["React" => 4, "Rust" => 4, "PHP" => 4];
$total = 0;
foreach ($counts as $count) {
    $total += $count;
}
echo $total;`,
        output: "12",
        why: "The loop reads three values. Each adds four lessons to the total.",
      },
      {
        title: "Return a summary",
        text: "Define a function that accepts two integers and returns the number of lessons left.",
        code: `<?php
function remaining(int $total, int $done): int {
    return max(0, $total - $done);
}

echo remaining(12, 5) . " lessons left";`,
        output: "7 lessons left",
        why: "Subtracting five from twelve leaves seven. The max call keeps the count from dropping below zero.",
      },
    ],
  },
];

export function introductoryLesson(key: string, lesson: string = "1") {
  const course = introductions.find((item) => item.key === key);
  const step = Number(lesson) - 1;
  if (!course || !Number.isInteger(step) || !course.lessons[step]) return null;
  return { course, step };
}
