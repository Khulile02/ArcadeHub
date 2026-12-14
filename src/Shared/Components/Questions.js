export const Questions = [
  // ==========================================
  // GEOGRAPHY
  // ==========================================

  {
    id: 1,
    category: "Geography",
    question: "Which is the largest ocean on Earth?",
    options: [
      "Atlantic Ocean",
      "Pacific Ocean",
      "Indian Ocean",
      "Arctic Ocean",
    ],
    answer: "Pacific Ocean",
    explanation:
      "The Pacific Ocean covers more surface area than any other ocean.",
  },
  {
    id: 2,
    category: "Geography",
    question: "Which African country was formerly known as Abyssinia?",
    options: ["Kenya", "Ethiopia", "Egypt", "Sudan"],
    answer: "Ethiopia",
    explanation: "Abyssinia is a historical name for Ethiopia.",
  },
  {
    id: 3,
    category: "Geography",
    question: "Which country has the largest land area?",
    options: ["Canada", "China", "Russia", "United States"],
    answer: "Russia",
    explanation:
      "Russia is the largest country by land area, stretching across Europe and Asia.",
  },
  {
    id: 4,
    category: "Geography",
    question: "Which South African province is the largest by area?",
    options: ["Gauteng", "Western Cape", "Northern Cape", "Eastern Cape"],
    answer: "Northern Cape",
    explanation:
      "The Northern Cape occupies approximately 30% of South Africa's land area.",
  },
  {
    id: 5,
    category: "Geography",
    question: "Which country is home to Machu Picchu?",
    options: ["Mexico", "Brazil", "Chile", "Peru"],
    answer: "Peru",
    explanation:
      "Machu Picchu is an ancient Inca settlement located in the Andes Mountains of Peru.",
  },

  // ==========================================
  // SCIENCE
  // ==========================================

  {
    id: 6,
    category: "Science",
    question: "Which planet rotates on its side?",
    options: ["Mars", "Jupiter", "Uranus", "Neptune"],
    answer: "Uranus",
    explanation:
      "Uranus has an axial tilt of approximately 98 degrees, causing it to rotate almost on its side.",
  },
  {
    id: 7,
    category: "Science",
    question: "What is the chemical symbol for potassium?",
    options: ["P", "K", "Po", "Pt"],
    answer: "K",
    explanation:
      "The symbol K comes from kalium, the Latin name for potassium.",
  },
  {
    id: 8,
    category: "Science",
    question: "Which organ produces insulin?",
    options: ["Liver", "Kidney", "Pancreas", "Heart"],
    answer: "Pancreas",
    explanation:
      "Beta cells in the pancreas produce insulin, which helps regulate blood glucose.",
  },
  {
    id: 9,
    category: "Science",
    question: "Which of these travels fastest through a vacuum?",
    options: ["Sound", "Light", "Wind", "Water"],
    answer: "Light",
    explanation:
      "Light travels through a vacuum at approximately 300,000 kilometres per second.",
  },
  {
    id: 10,
    category: "Science",
    question: "What is the most abundant gas in Earth's atmosphere?",
    options: ["Oxygen", "Carbon dioxide", "Hydrogen", "Nitrogen"],
    answer: "Nitrogen",
    explanation: "Nitrogen makes up approximately 78% of Earth's atmosphere.",
  },

  // ==========================================
  // HISTORY
  // ==========================================

  {
    id: 11,
    category: "History",
    question:
      "In which year did South Africa hold its first fully democratic national elections?",
    options: ["1990", "1992", "1994", "1996"],
    answer: "1994",
    explanation:
      "South Africa held its first fully democratic national elections in April 1994.",
  },
  {
    id: 12,
    category: "History",
    question: "Which ancient civilisation built the pyramids at Giza?",
    options: ["Romans", "Egyptians", "Greeks", "Persians"],
    answer: "Egyptians",
    explanation:
      "The pyramids at Giza were constructed during the Old Kingdom of ancient Egypt.",
  },
  {
    id: 13,
    category: "History",
    question: "In which year did the Berlin Wall fall?",
    options: ["1979", "1985", "1989", "1991"],
    answer: "1989",
    explanation:
      "The Berlin Wall opened on 9 November 1989, marking a major turning point in the Cold War.",
  },
  {
    id: 14,
    category: "History",
    question: "Who was the first person to walk on the Moon?",
    options: [
      "Yuri Gagarin",
      "Buzz Aldrin",
      "Neil Armstrong",
      "Michael Collins",
    ],
    answer: "Neil Armstrong",
    explanation:
      "Neil Armstrong became the first person to walk on the Moon during Apollo 11 in 1969.",
  },
  {
    id: 15,
    category: "History",
    question: "Which empire was ruled by Mansa Musa?",
    options: ["Roman Empire", "Mali Empire", "Ottoman Empire", "Zulu Kingdom"],
    answer: "Mali Empire",
    explanation:
      "Mansa Musa ruled the Mali Empire during the 14th century and was renowned for his wealth.",
  },

  // ==========================================
  // TECHNOLOGY
  // ==========================================

  {
    id: 16,
    category: "Technology",
    question: "What does API stand for?",
    options: [
      "Application Programming Interface",
      "Advanced Processing Integration",
      "Automated Program Installation",
      "Application Protocol Internet",
    ],
    answer: "Application Programming Interface",
    explanation:
      "An API defines how software components communicate with one another.",
  },
  {
    id: 17,
    category: "Technology",
    question: "Which HTTP status code indicates a successful request?",
    options: ["404", "500", "200", "403"],
    answer: "200",
    explanation: "HTTP 200 OK indicates that a request has succeeded.",
  },
  {
    id: 18,
    category: "Technology",
    question: "What is the binary representation of the decimal number 10?",
    options: ["1001", "1010", "1100", "1110"],
    answer: "1010",
    explanation: "Binary 1010 represents 8 + 2, which equals 10 in decimal.",
  },
  {
    id: 19,
    category: "Technology",
    question: "Which of these is a distributed version control system?",
    options: ["React", "MongoDB", "Git", "Docker"],
    answer: "Git",
    explanation:
      "Git tracks changes to source code and supports distributed collaboration.",
  },
  {
    id: 20,
    category: "Technology",
    question: "What does RAM stand for?",
    options: [
      "Random Access Memory",
      "Remote Application Management",
      "Rapid Access Machine",
      "Read Application Memory",
    ],
    answer: "Random Access Memory",
    explanation:
      "RAM temporarily stores data that a computer needs to access quickly.",
  },

  // ==========================================
  // LOGIC & MATHEMATICS
  // ==========================================

  {
    id: 21,
    category: "Logic & Mathematics",
    question: "What is the next number in the sequence: 2, 6, 12, 20, 30?",
    options: ["36", "40", "42", "48"],
    answer: "42",
    explanation:
      "The differences increase by two: 4, 6, 8, 10 and then 12. Therefore, 30 + 12 = 42.",
  },
  {
    id: 22,
    category: "Logic & Mathematics",
    question:
      "A product costs R800 and receives a 25% discount. What is the new price?",
    options: ["R575", "R600", "R650", "R700"],
    answer: "R600",
    explanation: "25% of R800 is R200. Subtracting R200 gives R600.",
  },
  {
    id: 23,
    category: "Logic & Mathematics",
    question:
      "If five machines make five products in five minutes, how long do 100 identical machines take to make 100 products?",
    options: ["5 minutes", "20 minutes", "100 minutes", "500 minutes"],
    answer: "5 minutes",
    explanation:
      "Each machine produces one product in five minutes. All 100 machines can operate simultaneously.",
  },
  {
    id: 24,
    category: "Logic & Mathematics",
    question: "Which number is not a prime number?",
    options: ["17", "23", "29", "39"],
    answer: "39",
    explanation: "39 is divisible by 3 and 13, so it is not a prime number.",
  },
  {
    id: 25,
    category: "Logic & Mathematics",
    question:
      "You overtake the person in second place during a race. What position are you now in?",
    options: ["First place", "Second place", "Third place", "Fourth place"],
    answer: "Second place",
    explanation:
      "Overtaking the person in second place means you take their position, not first place.",
  },

  // ==========================================
  // GENERAL KNOWLEDGE & ENTERTAINMENT
  // ==========================================

  {
    id: 26,
    category: "General Knowledge",
    question: "How many squares are on a standard chessboard?",
    options: ["48", "56", "64", "72"],
    answer: "64",
    explanation:
      "A standard chessboard contains eight rows and eight columns, giving 64 squares.",
  },
  {
    id: 27,
    category: "Entertainment",
    question: "Which country is associated with the origin of Amapiano?",
    options: ["Nigeria", "Ghana", "South Africa", "Kenya"],
    answer: "South Africa",
    explanation:
      "Amapiano originated in South Africa and combines elements of house music, jazz and other musical influences.",
  },
  {
    id: 28,
    category: "General Knowledge",
    question: "What is the largest living mammal?",
    options: ["African Elephant", "Blue Whale", "Sperm Whale", "Hippopotamus"],
    answer: "Blue Whale",
    explanation: "The blue whale is the largest known living animal on Earth.",
  },
  {
    id: 29,
    category: "Entertainment",
    question: "Which company originally developed the PlayStation console?",
    options: ["Nintendo", "Microsoft", "Sony", "Sega"],
    answer: "Sony",
    explanation: "Sony introduced the original PlayStation in Japan in 1994.",
  },
  {
    id: 30,
    category: "General Knowledge",
    question: "Which musical instrument typically contains 88 keys?",
    options: ["Violin", "Piano", "Trumpet", "Guitar"],
    answer: "Piano",
    explanation: "A standard modern piano has 52 white keys and 36 black keys.",
  },
];
