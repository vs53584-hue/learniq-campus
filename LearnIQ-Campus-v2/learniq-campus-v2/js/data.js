/* ==========================================================================
   Constants and practice questions (original items, not official papers)
   ========================================================================== */
const LEVELS = ["", "Beginner", "Intermediate", "Advanced"];

const RESOURCE_TYPES = {
  video: "Video lecture", notes: "Notes (PDF)", ppt: "Presentation", doc: "Document",
  paper: "Question paper", assignment: "Assignment brief", reference: "Reference material", image: "Image"
};
// Which file extensions each resource type accepts
const TYPE_EXT = {
  video: ["mp4", "webm"], notes: ["pdf"], ppt: ["ppt", "pptx"], doc: ["doc", "docx"], image: ["jpg", "jpeg", "png", "webp"],
  paper: ["pdf", "doc", "docx"], assignment: ["pdf", "doc", "docx"], reference: ["pdf", "doc", "docx", "ppt", "pptx"]
};
const VISIBILITY = { university: "Whole university", department: "My department only", private: "Draft (only me)" };
const ROLE_LABEL = { student: "Student", teacher: "Teacher", admin: "Administrator", dept_admin: "Department admin" };
const LF_CATEGORIES   = ["electronics", "id card", "books", "clothing", "keys", "bags", "wallet", "other"];
const NOTICE_CATEGORIES = { general: "General", exam: "Examination", holiday: "Holiday", department: "Department", urgent: "Urgent" };

// [topic, question, options, correctIndex, explanation] – shown under a resource whose topic matches
const QUESTIONS = [
  ["Limits",         "lim x→2 (x²−4)/(x−2) equals?",                 ["0", "2", "4", "∞"],                      2, "Factor: (x+2)(x−2)/(x−2) = x+2, so the limit is 4."],
  ["Limits",         "lim x→0 (sin x)/x equals?",                    ["0", "1", "∞", "undefined"],              1, "This is a standard limit and equals 1."],
  ["Limits",         "lim x→∞ 1/x equals?",                          ["1", "∞", "0", "−1"],                     2, "The denominator grows without bound, so the value tends to 0."],
  ["Derivatives",    "d/dx of x³ is?",                               ["3x²", "x²", "3x", "x⁴/4"],               0, "Power rule: n·xⁿ⁻¹."],
  ["Derivatives",    "d/dx of sin x is?",                            ["cos x", "−cos x", "−sin x", "tan x"],    0, "Standard derivative."],
  ["Derivatives",    "Derivative of e^(2x) is?",                     ["e^(2x)", "2e^(2x)", "2e^x", "x·e^(2x)"], 1, "Chain rule: the inner derivative 2 multiplies e^(2x)."],
  ["Matrices",       "det of [[1,2],[3,4]] is?",                     ["−2", "2", "10", "−10"],                  0, "ad − bc = 4 − 6 = −2."],
  ["Matrices",       "A is 2×3, B is 3×4. Size of AB?",              ["2×4", "3×3", "2×3", "4×2"],              0, "The result takes the rows of A and the columns of B."],
  ["Matrices",       "For identity matrix I, I·A equals?",           ["0", "A", "A²", "Aᵀ"],                    1, "The identity leaves A unchanged."],
  ["C Basics",       "printf format specifier for int?",             ["%d", "%f", "%c", "%s"],                  0, "%d prints a signed integer."],
  ["C Basics",       "int x = 7/2; value of x?",                     ["3.5", "3", "4", "2"],                    1, "Integer division truncates 3.5 to 3."],
  ["C Basics",       "A C statement normally ends with?",            [".", ";", ":", ","],                      1, "A semicolon terminates a statement."],
  ["Arrays & Loops", "int a[5]; valid indices are?",                 ["1–5", "0–4", "0–5", "1–4"],              1, "C arrays are zero-indexed."],
  ["Arrays & Loops", "for(i=0;i<3;i++) body runs how many times?",   ["2", "3", "4", "infinite"],               1, "i takes the values 0, 1, 2."],
  ["Arrays & Loops", "int a[]={2,4,6}; a[1] is?",                    ["2", "4", "6", "1"],                      1, "Index 1 is the second element."],
  ["Kinematics",     "u=0, a=2 m/s², t=5 s. Find v.",                ["5", "10", "2.5", "7"],                   1, "v = u + at = 10 m/s."],
  ["Kinematics",     "SI unit of acceleration?",                     ["m/s", "m/s²", "m²/s", "N"],              1, "Change in velocity per second."],
  ["Kinematics",     "At the top of a vertical throw, velocity is?", ["maximum", "0", "−g", "g"],               1, "Direction reverses there, so v = 0 (acceleration is still g)."],
  ["Newton's Laws",  "m = 3 kg, a = 4 m/s². Force?",                 ["7 N", "12 N", "0.75 N", "1.33 N"],       1, "F = ma = 12 N."],
  ["Newton's Laws",  "Newton's first law is about?",                 ["Inertia", "Gravitation", "Energy conservation", "Friction only"], 0, "A body keeps its state unless a net force acts."],
  ["Newton's Laws",  "Action–reaction forces act on?",               ["the same body", "different bodies", "only moving bodies", "only fluids"], 1, "Equal and opposite forces on two different bodies."]
];
