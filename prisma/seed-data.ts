export type SeedLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type SeedContentType = "VIDEO" | "TEXT" | "PRESENTATION";

export interface SeedInstructor {
  id: string;
  fullName: string;
  bio: string;
}

export interface SeedAnswer {
  text: string;
  isCorrect: boolean;
}

export interface SeedQuestion {
  text: string;
  allowMultiple: boolean;
  answers: SeedAnswer[];
}

export interface SeedTest {
  title: string;
  questions: SeedQuestion[];
}

export interface SeedLesson {
  title: string;
  contentType: SeedContentType;
  content: string;
}

export interface SeedModule {
  title: string;
  lessons: SeedLesson[];
  test?: SeedTest;
}

export interface SeedCourse {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  categoryName: string;
  instructorId: string;
  level: SeedLevel;
  durationHours: number;
  price: number;
  discountPrice?: number;
  isPublished: boolean;
  learningOutcomes: string[];
  modules: SeedModule[];
}

export interface SeedBlogPost {
  title: string;
  body: string;
  category: string | null;
  isPublished: boolean;
}

export const CATEGORY_NAMES: string[] = [
  "IT",
  "Programming",
  "Artificial Intelligence",
  "Data Science",
  "Business",
  "Management",
  "Marketing",
  "English Language",
  "Personal Development",
  "Education",
  "Professional Development"
];

export const seedInstructors: SeedInstructor[] = [
  {
    id: "demo-instructor",
    fullName: "Olena Kovalenko",
    bio: "Expert in programming and artificial intelligence. Has over 10 years of experience in software development and teaching students of various levels."
  },
  {
    id: "instructor-ivan",
    fullName: "Ivan Petrenko",
    bio: "Senior JavaScript developer and tech lead. Specializes in modern web technologies, mobile development, and scalable system architecture."
  },
  {
    id: "instructor-maria",
    fullName: "Maria Sydorchuk",
    bio: "Data Scientist with a deep understanding of machine learning. Worked on analytics projects in large international companies and research centers."
  },
  {
    id: "instructor-dmytro",
    fullName: "Dmytro Tkachenko",
    bio: "Certified project manager and business consultant. Helps IT companies build effective development processes and grow teams."
  },
  {
    id: "instructor-sofia",
    fullName: "Sofia Marchenko",
    bio: "UX designer and teacher with a focus on accessible interfaces and clear communication. Helps beginners build their first design portfolio."
  },
  {
    id: "instructor-andrii",
    fullName: "Andrii Bondarenko",
    bio: "Security engineer and data analyst. Explains complex topics in simple language and loves practical, hands-on exercises."
  }
];

export const seedCourses: SeedCourse[] = [
  {
    id: "demo-course-python",
    title: "Python for Beginners",
    shortDescription: "Master the basics of Python programming from scratch to your first programs.",
    fullDescription: "This course is designed for those who have never programmed before but want to start. You will learn basic Python syntax, data types, conditional statements, and loops. Upon completion, you will be able to write simple scripts to automate routine tasks. Practical assignments will help reinforce the material with real-world examples.",
    categoryName: "Programming",
    instructorId: "demo-instructor",
    level: "BEGINNER",
    durationHours: 12,
    price: 0,
    isPublished: true,
    learningOutcomes: [
      "Understanding fundamental programming concepts",
      "Ability to work with basic data types",
      "Creating your own functions and modules",
      "Working with files and handling exceptions"
    ],
    modules: [
      {
        title: "Module 1. Introduction to Python",
        lessons: [
          {
            title: "Lesson 1. What is Python and why do we need it",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=rfscVS0vtbw"
          },
          {
            title: "Lesson 2. Installing the interpreter",
            contentType: "TEXT",
            content: "To get started, we need to install the Python interpreter on your computer. You can download it from the official python.org website. During installation, make sure to check the box next to 'Add Python to PATH'—this is very important for working from the command line on many operating systems."
          },
          {
            title: "Lesson 3. Writing your first program",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/python-hello-world"
          }
        ],
        test: {
          title: "Test 1. Python Basics",
          questions: [
            {
              text: "Which function is used to output text to the screen in Python?",
              allowMultiple: false,
              answers: [
                { text: "print()", isCorrect: true },
                { text: "echo()", isCorrect: false },
                { text: "console.log()", isCorrect: false }
              ]
            },
            {
              text: "Which of the following are valid variable names?",
              allowMultiple: true,
              answers: [
                { text: "my_variable", isCorrect: true },
                { text: "_private_var", isCorrect: true },
                { text: "1st_number", isCorrect: false }
              ]
            },
            {
              text: "Which symbol is used for comments in Python?",
              allowMultiple: false,
              answers: [
                { text: "#", isCorrect: true },
                { text: "//", isCorrect: false },
                { text: "/*", isCorrect: false }
              ]
            }
          ]
        }
      },
      {
        title: "Module 2. Control Flow",
        lessons: [
          {
            title: "Lesson 4. Conditional statements if-else",
            contentType: "TEXT",
            content: "Conditional statements allow a program to make decisions depending on circumstances. Python uses the keyword if followed by a condition. It is important to remember indentation, as it defines blocks of code in Python."
          },
          {
            title: "Lesson 5. While and for loops",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=kqtD5dpn9C8"
          },
          {
            title: "Lesson 6. Practical application of loops",
            contentType: "TEXT",
            content: "Let's solve a few common problems using loops. For example, let's try to find the sum of all even numbers in a list. To do this, we will need a for loop and an if statement to check each element for evenness."
          }
        ]
      }
    ]
  },
  {
    id: "course-js-advanced",
    title: "Advanced JavaScript",
    shortDescription: "In-depth study of JavaScript, closures, asynchronous programming, and patterns.",
    fullDescription: "This course is designed for those who already know the basics of JavaScript and strive to become a Senior developer. You will learn the intricacies of the Event Loop, closures, prototypal inheritance, and modern APIs. We will break down complex concepts using real-world production examples. The course also covers performance optimization and memory management.",
    categoryName: "IT",
    instructorId: "instructor-ivan",
    level: "ADVANCED",
    durationHours: 30,
    price: 1500,
    discountPrice: 1200,
    isPublished: true,
    learningOutcomes: [
      "Confident use of asynchronous programming",
      "Understanding the inner workings of the Event Loop and V8",
      "Applying design patterns in JS",
      "Optimizing web application performance"
    ],
    modules: [
      {
        title: "Module 1. Under the Hood of JavaScript",
        lessons: [
          {
            title: "Lesson 1. How the V8 engine works",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=8aGhZQkoFbQ"
          },
          {
            title: "Lesson 2. Memory management and Garbage Collector",
            contentType: "TEXT",
            content: "In this lesson, we will look at how JavaScript manages memory. You will learn about Garbage Collection algorithms and how to avoid memory leaks. In particular, we will discuss circular references and memory profiling tools in Chrome DevTools."
          },
          {
            title: "Lesson 3. Closures in practice",
            contentType: "TEXT",
            content: "Closures are one of the most important concepts in JavaScript. They allow a function to remember the lexical environment in which it was created. We will write several useful utilities, such as debounce and throttle, using closures to maintain internal state."
          }
        ],
        test: {
          title: "Test 1. Deep JS",
          questions: [
            {
              text: "Which data structures are used for the microtask queue?",
              allowMultiple: false,
              answers: [
                { text: "Microtask Queue", isCorrect: true },
                { text: "Call Stack", isCorrect: false },
                { text: "Heap", isCorrect: false }
              ]
            },
            {
              text: "Which of the following methods return a Promise?",
              allowMultiple: true,
              answers: [
                { text: "fetch()", isCorrect: true },
                { text: "response.json()", isCorrect: true },
                { text: "setTimeout()", isCorrect: false }
              ]
            },
            {
              text: "How can you prevent object mutation?",
              allowMultiple: false,
              answers: [
                { text: "Object.freeze()", isCorrect: true },
                { text: "Object.assign()", isCorrect: false },
                { text: "let", isCorrect: false }
              ]
            }
          ]
        }
      },
      {
        title: "Module 2. Asynchronous JavaScript",
        lessons: [
          {
            title: "Lesson 4. Event Loop in the browser and Node.js",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=cCOL7MC4Pl0"
          },
          {
            title: "Lesson 5. Promises and async/await",
            contentType: "TEXT",
            content: "The async/await syntax significantly simplifies writing asynchronous code, making it look synchronous. However, it is important to understand that under the hood, these are still promises. We will explore common mistakes when handling errors in try/catch blocks and how to properly parallelize requests using Promise.all()."
          },
          {
            title: "Lesson 6. Web Workers",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/js-web-workers"
          }
        ]
      }
    ]
  },
  {
    id: "course-ai-intro",
    title: "Introduction to Artificial Intelligence",
    shortDescription: "Basic concepts of AI and machine learning without complex mathematical formulas.",
    fullDescription: "This course is designed for anyone interested in artificial intelligence who wants to understand how modern technologies work. We will cover the fundamentals of neural networks, natural language processing, and computer vision. The course does not require deep knowledge of mathematics or programming. You will learn to distinguish real AI capabilities from common myths.",
    categoryName: "Artificial Intelligence",
    instructorId: "instructor-maria",
    level: "BEGINNER",
    durationHours: 8,
    price: 0,
    isPublished: true,
    learningOutcomes: [
      "Understanding basic principles of AI operation",
      "Familiarity with key application areas of AI",
      "Ability to use ready-made AI tools",
      "Evaluating ethical aspects of artificial intelligence"
    ],
    modules: [
      {
        title: "Module 1. What is AI",
        lessons: [
          {
            title: "Lesson 1. History and evolution of AI",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=LPZh9BOjkQs"
          },
          {
            title: "Lesson 2. Machine Learning vs Classical Programming",
            contentType: "TEXT",
            content: "In classical programming, we write rules (code) that process data to produce an output. In machine learning, we feed data and expected results into an algorithm, and it infers the rules on its own. This makes it possible to solve problems that are difficult or impossible to program manually, such as recognizing cats in photos."
          },
          {
            title: "Lesson 3. Types of machine learning",
            contentType: "TEXT",
            content: "There are three main types of machine learning: supervised learning, unsupervised learning, and reinforcement learning. Each is applied to solve a specific class of problems. For example, supervised learning is ideal for image classification or real estate price prediction."
          }
        ],
        test: {
          title: "Test 1. AI Basics",
          questions: [
            {
              text: "Which approach requires labeled data to train a model?",
              allowMultiple: false,
              answers: [
                { text: "Supervised learning", isCorrect: true },
                { text: "Unsupervised learning", isCorrect: false },
                { text: "Reinforcement learning", isCorrect: false }
              ]
            },
            {
              text: "Which of the following technologies belong to the field of Artificial Intelligence?",
              allowMultiple: true,
              answers: [
                { text: "Computer vision", isCorrect: true },
                { text: "Natural language processing", isCorrect: true },
                { text: "HTML layout", isCorrect: false },
                { text: "Relational database management", isCorrect: false }
              ]
            },
            {
              text: "Can AI completely replace humans in creative professions at this stage?",
              allowMultiple: false,
              answers: [
                { text: "No, it is merely a powerful tool that assists", isCorrect: true },
                { text: "Yes, it has already replaced them completely", isCorrect: false },
                { text: "Creativity cannot be algorithmized at all", isCorrect: false }
              ]
            }
          ]
        }
      },
      {
        title: "Module 2. Neural Networks",
        lessons: [
          {
            title: "Lesson 4. How an artificial neuron works",
            contentType: "TEXT",
            content: "An artificial neuron is the basic unit of a neural network, inspired by biological human neurons. It receives input signals, multiplies them by weights, adds a bias, and passes the result through an activation function. In aggregate, this simple mathematical mechanism makes it possible to solve remarkably complex tasks."
          },
          {
            title: "Lesson 5. Deep Learning",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=aircAruvnKk"
          },
          {
            title: "Lesson 6. Modern generative models",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/generative-ai"
          }
        ]
      }
    ]
  },
  {
    id: "course-ds-pandas",
    title: "Data Analysis with Pandas",
    shortDescription: "A practical course on data processing and analysis using the Pandas library.",
    fullDescription: "This course unlocks the full power of the Pandas library for working with tabular data in Python. You will learn to load data from various sources, clean it of missing values and anomalies, merge tables, and group information for analytics. The course includes many practical assignments on real datasets to help you build your first portfolio.",
    categoryName: "Data Science",
    instructorId: "instructor-maria",
    level: "INTERMEDIATE",
    durationHours: 15,
    price: 2000,
    isPublished: true,
    learningOutcomes: [
      "Mastery of Series and DataFrame data structures",
      "Cleaning and preparing data for analysis",
      "Aggregating and grouping data using groupby",
      "Merging and joining multiple datasets into one"
    ],
    modules: [
      {
        title: "Module 1. Getting Started with Pandas",
        lessons: [
          {
            title: "Lesson 1. Series and DataFrame data structures",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=dcqPhpY7tWk"
          },
          {
            title: "Lesson 2. Reading and writing data from various sources",
            contentType: "TEXT",
            content: "Pandas supports a vast number of data formats: CSV, Excel, JSON, SQL, Parquet, and many others. Most often, the read_csv() function is used to load data into a DataFrame. We will examine the various parameters of this function in detail for proper recognition of dates, delimiters, indexes, and file encodings."
          },
          {
            title: "Lesson 3. Basic indexing and selection",
            contentType: "TEXT",
            content: "To select specific rows and columns in Pandas, the .loc[] and .iloc[] methods are used. It is essential to clearly understand the difference between them: loc searches by labels (index and column names), while iloc uses strictly integer positions, just like standard arrays or lists."
          }
        ],
        test: {
          title: "Test 1. Data Selection and Reading",
          questions: [
            {
              text: "Which method in Pandas is used to select rows by numeric index (position)?",
              allowMultiple: false,
              answers: [
                { text: ".iloc[]", isCorrect: true },
                { text: ".loc[]", isCorrect: false },
                { text: ".ix[]", isCorrect: false }
              ]
            },
            {
              text: "Which file formats can Pandas read directly?",
              allowMultiple: true,
              answers: [
                { text: "CSV", isCorrect: true },
                { text: "Excel", isCorrect: true },
                { text: "Parquet", isCorrect: true },
                { text: "JPEG", isCorrect: false }
              ]
            },
            {
              text: "What is the DataFrame structure in Pandas?",
              allowMultiple: false,
              answers: [
                { text: "A two-dimensional tabular data structure with labeled axes", isCorrect: true },
                { text: "A one-dimensional array with indexes", isCorrect: false },
                { text: "A special aggregation function", isCorrect: false }
              ]
            }
          ]
        }
      },
      {
        title: "Module 2. Data Cleaning and Transformation",
        lessons: [
          {
            title: "Lesson 4. Working with missing values",
            contentType: "TEXT",
            content: "Missing values often occur in real-world data (displayed as NaN or None). Pandas provides several strategies for handling these situations: removing rows with missing values entirely (dropna) or filling them with specific values (fillna), such as the mean or median. The choice of strategy always depends on the specifics of the given task."
          },
          {
            title: "Lesson 5. Merging different DataFrames",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=h4hOPGo4UVU"
          },
          {
            title: "Lesson 6. Grouping data (groupby method)",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/pandas-groupby"
          }
        ]
      }
    ]
  },
  {
    id: "course-business-strategy",
    title: "Business Strategy in Times of Crisis",
    shortDescription: "How to adapt your business model to rapid changes and find new opportunities during a crisis.",
    fullDescription: "This course is designed for small and medium-sized business owners, as well as company executives. We will analyze real-world case studies of organizations that successfully navigated economic crises. You will learn how to conduct flexible scenario planning, optimize costs without compromising product quality, and motivate your team during the most challenging times. The course includes ready-to-use templates for financial auditing of your business.",
    categoryName: "Business",
    instructorId: "instructor-dmytro",
    level: "ADVANCED",
    durationHours: 20,
    price: 3500,
    discountPrice: 2800,
    isPublished: true,
    learningOutcomes: [
      "Developing an actionable anti-crisis strategy",
      "Safely optimizing company operating expenses",
      "Scenario business planning for contingency situations",
      "Crisis management of risks and finances"
    ],
    modules: [
      {
        title: "Module 1. Crisis Situation Analysis",
        lessons: [
          {
            title: "Lesson 1. Auditing the current state of the company",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=qp0HIF3SfI4"
          },
          {
            title: "Lesson 2. SWOT analysis under uncertainty",
            contentType: "TEXT",
            content: "SWOT analysis remains an effective tool, but in severe crisis conditions, the emphasis shifts dramatically. Weaknesses become critical vulnerabilities for survival, and external Threats can materialize exceptionally fast. We will examine how to adapt this tool for rapid decision-making by management."
          },
          {
            title: "Lesson 3. Assessing business financial resilience",
            contentType: "TEXT",
            content: "The cardinal rule for business survival during a crisis is 'Cash is King'. It is essential to constantly monitor daily Cash Flow, maintain tight control over accounts receivable, and hold a financial safety cushion for at least several months. We will learn how to calculate the break-even point for optimistic and pessimistic scenarios."
          }
        ],
        test: {
          title: "Test 1. Strategic and Financial Analysis",
          questions: [
            {
              text: "What is the most critical metric for a company's survival during an acute crisis?",
              allowMultiple: false,
              answers: [
                { text: "Positive Cash Flow", isCorrect: true },
                { text: "Projected profit for the next year", isCorrect: false },
                { text: "Number of brand followers on social media", isCorrect: false }
              ]
            },
            {
              text: "Which components are mandatory elements of a classic SWOT analysis?",
              allowMultiple: true,
              answers: [
                { text: "Strengths", isCorrect: true },
                { text: "Opportunities", isCorrect: true },
                { text: "Weaknesses", isCorrect: true },
                { text: "Taxes", isCorrect: false }
              ]
            },
            {
              text: "What is the primary objective of developing scenario planning for a company?",
              allowMultiple: false,
              answers: [
                { text: "Preparing actionable plans for different scenarios", isCorrect: true },
                { text: "Forecasting a single future scenario as accurately as possible", isCorrect: false },
                { text: "Drafting the annual employee vacation schedule", isCorrect: false }
              ]
            }
          ]
        }
      },
      {
        title: "Module 2. Decisive Action and Transformation",
        lessons: [
          {
            title: "Lesson 4. Business model pivot",
            contentType: "TEXT",
            content: "If old sales channels stop working due to a crisis, a company must quickly find new sources of revenue. This could mean transitioning to online sales, shifting target audiences dramatically, or creating entirely new services from existing resources (a process known as a pivot). Readiness for drastic change often determines whether a company survives at all."
          },
          {
            title: "Lesson 5. Effective cost optimization",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=502ILHjX9EE"
          },
          {
            title: "Lesson 6. Working with a demotivated team",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/team-management-crisis"
          }
        ]
      }
    ]
  },
  {
    id: "course-marketing-basics",
    title: "Fundamentals of Digital Marketing",
    shortDescription: "Learn how to attract customers online using modern promotional channels.",
    fullDescription: "This course covers all key tools of modern digital marketing: search engine optimization (SEO), pay-per-click advertising, social media marketing (SMM), and email marketing. You will learn to independently create effective ad campaigns, analyze their performance in analytics tools, and properly optimize advertising budgets. Practical assignments will allow you to launch your first ads while taking the course on the platform.",
    categoryName: "Marketing",
    instructorId: "demo-instructor",
    level: "BEGINNER",
    durationHours: 25,
    price: 1000,
    isPublished: false,
    learningOutcomes: [
      "Understanding every stage of the sales funnel",
      "Setting up targeted advertising independently",
      "Basics of SEO copywriting and optimization",
      "Analyzing key performance metrics (ROI, CPA)"
    ],
    modules: [
      {
        title: "Module 1. Introduction to Digital Marketing",
        lessons: [
          {
            title: "Lesson 1. Overview of key acquisition channels",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=qp0HIF3SfI4"
          },
          {
            title: "Lesson 2. Creating a target audience profile",
            contentType: "TEXT",
            content: "Before spending a single cent on advertising, you must clearly understand who your customer is. Creating a detailed profile of your target audience (the customer avatar) helps you craft relevant ad messages and accurately choose the right communication channels. We will use the Jobs To Be Done framework to deeply analyze user needs."
          },
          {
            title: "Lesson 3. How the sales funnel works",
            contentType: "TEXT",
            content: "A sales funnel schematically illustrates the entire customer journey from the very first encounter with your brand to making a successful purchase. At each stage of the funnel (Awareness, Interest, Decision, Action), entirely different digital marketing tools come into play. We will learn how to measure conversion rates between these stages and identify bottlenecks where customers drop off."
          }
        ]
      },
      {
        title: "Module 2. SMM and Targeting",
        lessons: [
          {
            title: "Lesson 4. Proper profile setup and optimization",
            contentType: "TEXT",
            content: "Your official social media pages are the modern storefront of your business. They must instantly build user trust and clearly explain what you do and what problem you solve. We will analyze examples of successful and frankly poor profile designs on Instagram, Facebook, and LinkedIn in detail."
          },
          {
            title: "Lesson 5. Setting up Meta Ads Manager",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=qp0HIF3SfI4"
          },
          {
            title: "Lesson 6. Analyzing results after campaign launch",
            contentType: "TEXT",
            content: "After hitting the launch button on an ad, the marketer's work has truly just begun. You need to constantly and closely monitor key metrics (CTR, CPC, CPA) and run regular A/B tests on ad creatives and copy to steadily reduce customer acquisition cost. We will use Facebook Ads Manager for in-depth analytics."
          }
        ]
      }
    ]
  },
  {
    id: "course-english-it",
    title: "English for IT Professionals",
    shortDescription: "Boost your English proficiency to succeed in interviews and work effectively in an international team.",
    fullDescription: "Confident knowledge of English is a critical factor for career advancement in modern IT. This course focuses specifically on technical vocabulary for developers, proper business correspondence, and preparing for technical and soft-skill interviews in English. You will learn to confidently pitch your ideas during daily standups and write clear, well-structured documentation for your code.",
    categoryName: "English Language",
    instructorId: "instructor-ivan",
    level: "INTERMEDIATE",
    durationHours: 40,
    price: 2500,
    isPublished: true,
    learningOutcomes: [
      "Fluent and confident performance in technical interviews in English",
      "Deep understanding of modern professional IT slang",
      "Writing polite business correspondence with international clients",
      "Active participation in daily Scrum meetings without a language barrier"
    ],
    modules: [
      {
        title: "Module 1. A Successful Technical Interview",
        lessons: [
          {
            title: "Lesson 1. Talking about your professional experience",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=d0yGdNEWdn0"
          },
          {
            title: "Lesson 2. Describing and defending technical decisions",
            contentType: "TEXT",
            content: "In a technical interview, you will often be asked to explain in detail why you chose a particular technology, framework, or architectural pattern. We will learn useful phrases and grammatical structures to clearly argue your choices, compare alternatives, and discuss trade-offs. We will also review common mistakes developers make when using English terminology."
          },
          {
            title: "Lesson 3. Great questions for the recruiter and team",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/english-interview-questions"
          }
        ],
        test: {
          title: "Test 1. Interview in English",
          questions: [
            {
              text: "Which grammatical construction is best suited to describe your years of experience that continues into the present?",
              allowMultiple: false,
              answers: [
                { text: "I have been working in IT for 5 years...", isCorrect: true },
                { text: "I do working here 5 years...", isCorrect: false },
                { text: "My experience is 5 years make code...", isCorrect: false }
              ]
            },
            {
              text: "Which of the following words help professionally describe the drawbacks of a technical solution?",
              allowMultiple: true,
              answers: [
                { text: "drawback", isCorrect: true },
                { text: "disadvantage", isCorrect: true },
                { text: "bottleneck", isCorrect: true },
                { text: "benefit", isCorrect: false }
              ]
            },
            {
              text: "How can you politely and professionally ask an interviewer to repeat an unclear question?",
              allowMultiple: false,
              answers: [
                { text: "Could you please rephrase that for me?", isCorrect: true },
                { text: "What did you say?", isCorrect: false },
                { text: "Repeat your question now.", isCorrect: false }
              ]
            }
          ]
        }
      },
      {
        title: "Module 2. Working in an International Team",
        lessons: [
          {
            title: "Lesson 4. Vocabulary for Daily Standups",
            contentType: "TEXT",
            content: "Daily team meetings require maximum clarity and conciseness. The status report format is usually standard: what I did yesterday, what I plan to do today, and whether I have any blockers. We will cover the essential vocabulary for briefly describing task statuses, clearly reporting bugs, and properly asking colleagues in different time zones for assistance."
          },
          {
            title: "Lesson 5. Comments during Code Review",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=d0yGdNEWdn0"
          },
          {
            title: "Lesson 6. Fundamentals of business correspondence",
            contentType: "TEXT",
            content: "Emails to clients and quick messages in corporate Slack require completely different levels of formality. We will learn how to write polite, clear requests, escalate critical issues to managers, and respond to criticism from dissatisfied clients as professionally and objectively as possible."
          }
        ]
      }
    ]
  },
  {
    id: "course-personal-growth",
    title: "Time Management and Personal Effectiveness",
    shortDescription: "Proven time management techniques to achieve your goals without burnout.",
    fullDescription: "This course will help you take full control of your work and personal time. You will discover how the most popular time management techniques work: the Pomodoro Technique, the Eisenhower Matrix for prioritization, and the GTD (Getting Things Done) system. We will also explore the critical importance of quality rest, healthy sleep, and regular digital detoxing to maintain consistently high productivity over the long term and prevent burnout.",
    categoryName: "Personal Development",
    instructorId: "demo-instructor",
    level: "BEGINNER",
    durationHours: 6,
    price: 0,
    isPublished: true,
    learningOutcomes: [
      "Ability to prioritize daily tasks effectively",
      "Applying the Pomodoro Technique for focus",
      "Significantly reducing stress caused by constant multitasking",
      "Building a healthy work-life balance"
    ],
    modules: [
      {
        title: "Module 1. Fundamentals of Effectiveness and Focus",
        lessons: [
          {
            title: "Lesson 1. The destructive myth of multitasking",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=arj7oStGLkU"
          },
          {
            title: "Lesson 2. How the Eisenhower Matrix works",
            contentType: "TEXT",
            content: "The Eisenhower Matrix is an exceptionally simple yet powerful tool for daily prioritization. All your tasks are divided into four categories: important and urgent, important but not urgent, not important but urgent, and not important and not urgent. The secret of productive people is to spend most of their working time in the 'important, but not urgent' quadrant, thereby preventing emergencies before they occur."
          },
          {
            title: "Lesson 3. Secrets of the Pomodoro Technique",
            contentType: "TEXT",
            content: "The Pomodoro Technique involves breaking monotonous work into 25-minute intervals of deep focus (sprints), each followed by a mandatory 5-minute break. This helps the brain maintain a high level of attention and effectively prevent fatigue. After every four such 'pomodoros', a longer break of 20–30 minutes is taken."
          }
        ],
        test: {
          title: "Test 1. Time Management Basics",
          questions: [
            {
              text: "Which tasks from the Eisenhower Matrix do experts recommend delegating to others when possible?",
              allowMultiple: false,
              answers: [
                { text: "Not important, but urgent tasks", isCorrect: true },
                { text: "Important and urgent tasks", isCorrect: false },
                { text: "Important, but not urgent strategic tasks", isCorrect: false }
              ]
            },
            {
              text: "What real benefits does regular use of the Pomodoro Technique provide?",
              allowMultiple: true,
              answers: [
                { text: "Reduces overall fatigue at the end of the day", isCorrect: true },
                { text: "Helps take the first step on a difficult task", isCorrect: true },
                { text: "Helps avoid distractions during a sprint", isCorrect: true },
                { text: "Automates routine work for you", isCorrect: false }
              ]
            },
            {
              text: "Is so-called multitasking effective for complex mental work?",
              allowMultiple: false,
              answers: [
                { text: "No, it drastically reduces productivity due to constant context-switching costs", isCorrect: true },
                { text: "Yes, it allows getting twice as much done in the same amount of time", isCorrect: false },
                { text: "Yes, if you listen to fast music while working", isCorrect: false }
              ]
            }
          ]
        }
      },
      {
        title: "Module 2. Habits, Energy, and Recovery",
        lessons: [
          {
            title: "Lesson 4. The power of automatic habits",
            contentType: "TEXT",
            content: "Neuroscience research shows that a significant portion of our daily actions are actually automatic brain habits rather than conscious decisions. Forming healthy morning and evening routines saves limited willpower for truly important and complex tasks during the workday. We will explore the core habit loop behind any habit: 'trigger - action - reward'."
          },
          {
            title: "Lesson 5. Sleep as the foundation of productivity",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=arj7oStGLkU"
          },
          {
            title: "Lesson 6. Rules of digital detox",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/digital-detox"
          }
        ]
      }
    ]
  },
  {
    id: "course-management-agile",
    title: "Project Management with Agile",
    shortDescription: "A practical guide to using Scrum and Kanban methodologies for modern IT teams.",
    fullDescription: "Agile methodologies have long been the de facto standard in the software industry. This course will help you deeply understand the true Agile philosophy and learn how to apply the Scrum and Kanban frameworks effectively in real practice. We will break down all roles, artifacts, and ceremonies in detail, and examine common antipatterns that ruin team productivity every day instead of helping it.",
    categoryName: "Management",
    instructorId: "instructor-dmytro",
    level: "INTERMEDIATE",
    durationHours: 18,
    price: 4000,
    discountPrice: 3500,
    isPublished: true,
    learningOutcomes: [
      "A true understanding of Agile Manifesto principles",
      "Organizing team work properly using Scrum",
      "Using Kanban boards effectively for visualization",
      "Conducting effective retrospectives that improve processes"
    ],
    modules: [
      {
        title: "Module 1. Introduction to Agile Philosophy and Scrum",
        lessons: [
          {
            title: "Lesson 1. Breaking down the Agile Manifesto",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=502ILHjX9EE"
          },
          {
            title: "Lesson 2. Scrum roles and areas of responsibility",
            contentType: "TEXT",
            content: "The Scrum framework clearly defines only three key roles: Product Owner (solely responsible for maximizing the value of the product), Scrum Master (responsible for upholding the process and removing team impediments), and Developers (the development team building the product). It is critical that these roles are not combined in a single person, as this consistently creates a harmful conflict of interest. We will examine common pitfalls in role allocation."
          },
          {
            title: "Lesson 3. Scrum framework artifacts",
            contentType: "TEXT",
            content: "The core artifacts are the Product Backlog (all existing product requirements), Sprint Backlog (selected tasks for the current sprint), and the Increment itself (a finished, functioning part of the product). Absolute transparency of these three artifacts is a critical prerequisite for project success. We will also learn how to write quality User Stories and establish a clear Definition of Done for the team."
          }
        ],
        test: {
          title: "Test 1. Scrum Framework",
          questions: [
            {
              text: "Who on a Scrum team is fully responsible for maximizing the value of the product?",
              allowMultiple: false,
              answers: [
                { text: "Product Owner", isCorrect: true },
                { text: "Scrum Master", isCorrect: false },
                { text: "Chief Executive Officer (CEO)", isCorrect: false }
              ]
            },
            {
              text: "Which of the following events (ceremonies) are required according to the Scrum Guide?",
              allowMultiple: true,
              answers: [
                { text: "Daily Scrum", isCorrect: true },
                { text: "Sprint Retrospective", isCorrect: true },
                { text: "Sprint Planning", isCorrect: true },
                { text: "Monthly investor report", isCorrect: false }
              ]
            },
            {
              text: "What best describes the concept of a Sprint in Scrum methodology?",
              allowMultiple: false,
              answers: [
                { text: "A fixed, short timebox during which a working increment is created", isCorrect: true },
                { text: "A special running program for the team", isCorrect: false },
                { text: "A type of complex issue in Jira", isCorrect: false }
              ]
            }
          ]
        }
      },
      {
        title: "Module 2. Kanban Method and Continuous Optimization",
        lessons: [
          {
            title: "Lesson 4. Core principles of Kanban",
            contentType: "TEXT",
            content: "Unlike Scrum with its strict, fixed sprints, Kanban focuses entirely on maintaining a continuous flow of task delivery. The primary principle of this method is complete visualization of all work and mandatory limits on the number of tasks in progress at any one time (known as WIP limits). This makes it possible to spot bottlenecks in the development process much faster and eliminate them."
          },
          {
            title: "Lesson 5. How WIP (Work In Progress) limits work",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=2Vt7Ik8Ublw"
          },
          {
            title: "Lesson 6. Key flow metrics (Lead Time & Cycle Time)",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/kanban-metrics"
          }
        ]
      }
    ]
  },
  {
    id: "course-teaching-methods",
    title: "Modern Teaching Methodologies",
    shortDescription: "Learn how to teach adults with maximum effectiveness using interactive methods and microlearning.",
    fullDescription: "This intensive course is specifically designed for anyone aspiring to share their expertise: corporate mentors, trainers, educators, and future online course creators. We will thoroughly examine the core principles of andragogy (adult learning theory), modern instructional design, and psychological techniques to sustain student motivation over time. Special emphasis is placed on the practical application of this theoretical knowledge with real audiences.",
    categoryName: "Education",
    instructorId: "instructor-maria",
    level: "INTERMEDIATE",
    durationHours: 10,
    price: 0,
    isPublished: true,
    learningOutcomes: [
      "Deep understanding of core andragogical principles",
      "Ability to design logically structured learning curricula",
      "Designing valid and effective knowledge assessment tests",
      "Successfully gamifying mundane educational experiences"
    ],
    modules: [
      {
        title: "Module 1. How Adults Learn",
        lessons: [
          {
            title: "Lesson 1. How Andragogy differs from Pedagogy",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=iG9CE55wbtY"
          },
          {
            title: "Lesson 2. Sustaining adult student motivation",
            contentType: "TEXT",
            content: "Unlike children, adult learners almost always have very specific, pragmatic goals for their studies (such as an urgent career change or a salary increase at their current job). However, their motivation can decline rapidly due to fatigue after work or a lack of free time for homework. Utilizing microlearning (very short, focused lessons) and delivering prompt, constructive feedback helps keep interest in the course high until the very end."
          },
          {
            title: "Lesson 3. David Kolb's Learning Cycle",
            contentType: "TEXT",
            content: "David Kolb's well-known experiential learning cycle describes effective knowledge acquisition as a continuous transformation of experience. It includes four mandatory stages: concrete experience, reflective observation, abstract conceptualization (deriving rules), and active experimentation with these rules in practice. An ideal learning journey expertly guides the student through all four of these stages without exception."
          }
        ]
      },
      {
        title: "Module 2. Modern Learning Experience Design",
        lessons: [
          {
            title: "Lesson 4. The classic ADDIE model",
            contentType: "TEXT",
            content: "ADDIE is the most classic and widely used model for professional instructional design. The acronym stands for a sequence of steps: Analysis, Design, Development, Implementation, and Evaluation. Each of these five phases is vital to crafting a truly high-quality educational product that solves real learner problems."
          },
          {
            title: "Lesson 5. Creating visually effective presentations",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=Iwpi1Lm6dFo"
          },
          {
            title: "Lesson 6. Accurately assessing student knowledge",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/instructional-design-assessment"
          }
        ]
      }
    ]
  },
  {
    id: "course-career-dev",
    title: "Building a Successful Career",
    shortDescription: "How to write a winning modern resume, ace a challenging interview, and land your dream job offer.",
    fullDescription: "This practical course reveals all the secrets of successfully finding a great job in today's highly competitive market. We will analyze the proper structure of a winning resume, building a professional LinkedIn profile, and effective networking strategies to uncover hidden job openings. You will learn how to answer tricky questions from seasoned recruiters with confidence and negotiate your salary effectively. The course contains many real examples of great and poor resumes with detailed breakdowns.",
    categoryName: "Professional Development",
    instructorId: "instructor-dmytro",
    level: "BEGINNER",
    durationHours: 7,
    price: 0,
    isPublished: true,
    learningOutcomes: [
      "Creating a professional CV and an engaging cover letter",
      "Setting up an All-Star LinkedIn profile",
      "Acing behavioral interviews using proven frameworks",
      "Skillfully negotiating salary with prospective employers"
    ],
    modules: [
      {
        title: "Module 1. Preparing for an Active Job Search",
        lessons: [
          {
            title: "Lesson 1. Labor market analysis and effective goal setting",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=qp0HIF3SfI4"
          },
          {
            title: "Lesson 2. Secrets of an ideal resume that sells",
            contentType: "TEXT",
            content: "Your resume is your primary marketing tool during the job hunt. It must clearly demonstrate your unique value to a specific employer. Always use strong action verbs (such as developed, optimized, increased revenue) and provide concrete quantitative metrics for your achievements. Strictly avoid overused cliches like 'sociable', 'stress-resistant', or 'fast learner' without backing those words up with real facts from your experience."
          },
          {
            title: "Lesson 3. Maximizing your LinkedIn profile",
            contentType: "TEXT",
            content: "Today, LinkedIn is the number one talent search tool for recruiters worldwide. Carefully fill out all suggested profile sections, make sure to add a high-quality professional photo, and don't hesitate to ask former colleagues for recommendations. Active participation in professional discussions in comments significantly boosts your profile's visibility in recruiter search results."
          }
        ]
      },
      {
        title: "Module 2. Interview, Negotiation, and Offer",
        lessons: [
          {
            title: "Lesson 4. Behavioral interviews using the STAR method",
            contentType: "TEXT",
            content: "The STAR framework (Situation, Task, Action, Result) is the best and most professional way to answer common questions like 'Tell me about a time when you...'. It helps structure your response clearly and focus the interviewer's attention specifically on your concrete actions and measurable results rather than abstract thoughts."
          },
          {
            title: "Lesson 5. Negotiating your starting salary",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=qp0HIF3SfI4"
          },
          {
            title: "Lesson 6. How to choose the right company for you",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/choosing-company"
          }
        ]
      }
    ]
  },
  {
    id: "course-react-native",
    title: "Mobile Development with React Native",
    shortDescription: "Build high-performance cross-platform mobile apps for iOS and Android using JavaScript.",
    fullDescription: "The React Native framework allows modern web developers to create full-featured, fast mobile apps using their familiar technology stack. In this comprehensive course, you will go all the way from scratch: from setting up a local development environment to successfully publishing your app to the App Store and Google Play. We will examine complex native modules, navigation setup, smooth animations, and global state management in detail.",
    categoryName: "Programming",
    instructorId: "instructor-ivan",
    level: "ADVANCED",
    durationHours: 35,
    price: 5000,
    isPublished: true,
    learningOutcomes: [
      "Designing responsive UI for mobile screens of various sizes",
      "Working professionally with stack and tab navigation via React Navigation",
      "Integrating native device APIs (camera, geolocation, push notifications)",
      "Preparing for release and publishing apps to app stores"
    ],
    modules: [
      {
        title: "Module 1. Getting Started with React Native",
        lessons: [
          {
            title: "Lesson 1. Architecture of the React Native framework",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=0-S5a0eXPoc"
          },
          {
            title: "Lesson 2. Setting up the environment (React Native CLI vs Expo)",
            contentType: "TEXT",
            content: "There are two main popular routes to start developing a mobile app with React Native: using the Expo toolchain or the React Native CLI. Expo significantly simplifies initial setup and project configuration, but it also has certain limitations when working with custom native code in Java or Swift. We will examine the pros and cons of both approaches for different project types and scales."
          },
          {
            title: "Lesson 3. Core components (View, Text, Image)",
            contentType: "TEXT",
            content: "In React Native, platform-independent components are used instead of familiar web HTML tags. The View component is a direct equivalent of the web div tag, while Text is used exclusively for rendering text on the screen. Styling these components is done using the StyleSheet object, which is very similar to standard web CSS, but has specific differences in its Flexbox positioning system implementation."
          }
        ],
        test: {
          title: "Test 1. React Native Architecture and Components",
          questions: [
            {
              text: "Which core component is used in React Native instead of the standard HTML <div> tag?",
              allowMultiple: false,
              answers: [
                { text: "<View>", isCorrect: true },
                { text: "<Container>", isCorrect: false },
                { text: "<Box>", isCorrect: false },
                { text: "<Div>", isCorrect: false }
              ]
            },
            {
              text: "Which tools are most commonly used to initialize and create new React Native projects?",
              allowMultiple: true,
              answers: [
                { text: "Expo CLI", isCorrect: true },
                { text: "React Native Community CLI", isCorrect: true },
                { text: "Create React App", isCorrect: false },
                { text: "Angular CLI", isCorrect: false }
              ]
            },
            {
              text: "Does developer-written JavaScript code compile directly into native machine code (Java/Kotlin or Objective-C/Swift)?",
              allowMultiple: false,
              answers: [
                { text: "No, JS code runs in a specialized engine and communicates with the native OS layer asynchronously via a bridge", isCorrect: true },
                { text: "Yes, it compiles completely into machine code before running", isCorrect: false },
                { text: "Yes, but this only works for the iOS platform", isCorrect: false }
              ]
            }
          ]
        }
      },
      {
        title: "Module 2. Navigation, State, and Animations",
        lessons: [
          {
            title: "Lesson 4. Routing with React Navigation",
            contentType: "TEXT",
            content: "Navigation in mobile apps differs substantially from traditional link-based navigation on websites. We will use the popular React Navigation library to build familiar stack, tab (bottom tabs), and drawer navigation for users. It is crucial to learn how to properly pass parameters between screens and handle the hardware 'Back' button correctly on Android devices."
          },
          {
            title: "Lesson 5. Working with global state via Redux Toolkit",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=9boMnm5X9ak"
          },
          {
            title: "Lesson 6. Building 60fps animations with Reanimated",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/react-native-animations"
          }
        ]
      }
    ]
  },
  {
    id: "course-sql-analytics",
    title: "SQL for Data Analysis",
    shortDescription: "Learn to ask databases real business questions with SELECT, JOIN and GROUP BY.",
    fullDescription: "This course teaches you to work with relational databases the way analysts do every day. You will write queries to filter, sort and combine data from several tables, and summarize it with aggregate functions. Every lesson uses small realistic datasets so you can see how a query turns raw rows into an answer. By the end you will be able to prepare your own reports without waiting for a developer.",
    categoryName: "Data Science",
    instructorId: "instructor-andrii",
    level: "BEGINNER",
    durationHours: 14,
    price: 0,
    isPublished: true,
    learningOutcomes: [
      "Write SELECT queries with filtering and sorting",
      "Combine tables with INNER and LEFT JOIN",
      "Summarize data with GROUP BY and aggregate functions",
      "Turn a business question into a correct query",
    ],
    modules: [
      {
        title: "Module 1. Querying a single table",
        lessons: [
          {
            title: "Lesson 1. What is a relational database",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=HXV3zeQKqGY"
          },
          {
            title: "Lesson 2. SELECT and WHERE",
            contentType: "TEXT",
            content: "SELECT chooses the columns you want to see and FROM names the table. WHERE keeps only the rows that match a condition, for example WHERE price > 100. Conditions can be combined with AND and OR, and parentheses make the order explicit."
          },
          {
            title: "Lesson 3. Sorting and limiting results",
            contentType: "TEXT",
            content: "ORDER BY sorts the result by one or more columns, ascending by default and descending with DESC. LIMIT returns only the first rows, which is useful for top-N reports such as the five best-selling products."
          },
        ],
        test: {
          title: "Test 1. Querying basics",
          questions: [
            {
              text: "Which clause keeps only the rows that match a condition?",
              allowMultiple: false,
              answers: [
                { text: "WHERE", isCorrect: true },
                { text: "ORDER BY", isCorrect: false },
                { text: "LIMIT", isCorrect: false },
              ]
            },
            {
              text: "Which keyword sorts the result from the highest to the lowest value?",
              allowMultiple: false,
              answers: [
                { text: "ORDER BY ... DESC", isCorrect: true },
                { text: "GROUP BY ... DESC", isCorrect: false },
                { text: "SORT ... DOWN", isCorrect: false },
              ]
            },
            {
              text: "Which of these are aggregate functions?",
              allowMultiple: true,
              answers: [
                { text: "COUNT", isCorrect: true },
                { text: "SUM", isCorrect: true },
                { text: "AVG", isCorrect: true },
                { text: "WHERE", isCorrect: false },
              ]
            },
          ]
        }
      },
      {
        title: "Module 2. Joins and aggregation",
        lessons: [
          {
            title: "Lesson 4. Combining tables with JOIN",
            contentType: "TEXT",
            content: "A JOIN links rows from two tables through a shared column, such as customer_id. INNER JOIN keeps only rows that match in both tables, while LEFT JOIN keeps every row from the left table and fills missing matches with NULL."
          },
          {
            title: "Lesson 5. GROUP BY and aggregate functions",
            contentType: "TEXT",
            content: "GROUP BY splits rows into groups and an aggregate function such as COUNT, SUM or AVG summarizes each group. HAVING filters groups after aggregation, while WHERE filters rows before it."
          },
          {
            title: "Lesson 6. From question to query",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/sql-question-to-query"
          },
        ],
      },
    ]
  },
  {
    id: "course-git-github",
    title: "Git and GitHub Essentials",
    shortDescription: "Track your changes, work in branches and collaborate through GitHub like a professional.",
    fullDescription: "Version control is a daily tool for every developer, and Git is the standard. This course starts from an empty folder and takes you through commits, branches, merging and pull requests. You will learn how to undo mistakes safely and how to resolve conflicts without panic. The practical tasks use GitHub so you finish with a public profile and your first contribution.",
    categoryName: "IT",
    instructorId: "instructor-ivan",
    level: "BEGINNER",
    durationHours: 8,
    price: 0,
    isPublished: true,
    learningOutcomes: [
      "Create a repository and make meaningful commits",
      "Work with branches and merge them",
      "Open and review a pull request on GitHub",
      "Resolve a merge conflict and undo mistakes safely",
    ],
    modules: [
      {
        title: "Module 1. Git fundamentals",
        lessons: [
          {
            title: "Lesson 1. Why version control",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=hwP7WQkmECE"
          },
          {
            title: "Lesson 2. Your first repository",
            contentType: "TEXT",
            content: "git init creates a repository in the current folder. git add chooses which changes go into the next snapshot and git commit saves that snapshot with a message. A good message explains why the change was made, not only what changed."
          },
          {
            title: "Lesson 3. Reading the history",
            contentType: "TEXT",
            content: "git status shows what has changed, git log lists previous commits and git diff shows the exact lines that differ. Reading the history before you act helps you avoid most mistakes."
          },
        ],
        test: {
          title: "Test 1. Git basics",
          questions: [
            {
              text: "Which command saves a snapshot of the staged changes?",
              allowMultiple: false,
              answers: [
                { text: "git commit", isCorrect: true },
                { text: "git init", isCorrect: false },
                { text: "git log", isCorrect: false },
              ]
            },
            {
              text: "Which command shows the list of previous commits?",
              allowMultiple: false,
              answers: [
                { text: "git log", isCorrect: true },
                { text: "git add", isCorrect: false },
                { text: "git push", isCorrect: false },
              ]
            },
            {
              text: "Which of these are good habits when committing?",
              allowMultiple: true,
              answers: [
                { text: "Write a message that explains why", isCorrect: true },
                { text: "Commit small, related changes", isCorrect: true },
                { text: "Commit everything once a month", isCorrect: false },
              ]
            },
          ]
        }
      },
      {
        title: "Module 2. Branches and GitHub",
        lessons: [
          {
            title: "Lesson 4. Branches and merging",
            contentType: "TEXT",
            content: "A branch is a separate line of work, so you can try an idea without touching the main code. git switch -c feature creates and opens a branch, and git merge brings its commits back into another branch when the work is ready."
          },
          {
            title: "Lesson 5. Pull requests",
            contentType: "TEXT",
            content: "A pull request asks the team to review your branch before it is merged. A good one is small, has a clear description and links to the problem it solves. Reviewers leave comments, and you push more commits until everyone agrees."
          },
          {
            title: "Lesson 6. Conflicts and undoing mistakes",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/git-conflicts-and-undo"
          },
        ],
      },
    ]
  },
  {
    id: "course-cybersecurity",
    title: "Cybersecurity Basics for Everyone",
    shortDescription: "Protect your accounts, devices and data from the most common online threats.",
    fullDescription: "Most attacks succeed because of simple human mistakes, not advanced hacking. This course explains how phishing, weak passwords and unsafe networks lead to real losses, and what you can do about each one. You will set up strong authentication, learn to recognize suspicious messages and build a short personal security checklist. No technical background is required.",
    categoryName: "IT",
    instructorId: "instructor-andrii",
    level: "BEGINNER",
    durationHours: 10,
    price: 0,
    isPublished: true,
    learningOutcomes: [
      "Recognize phishing messages and fake websites",
      "Create and manage strong unique passwords",
      "Enable two-factor authentication on key accounts",
      "Keep devices and public Wi-Fi use safe",
    ],
    modules: [
      {
        title: "Module 1. Threats you meet every day",
        lessons: [
          {
            title: "Lesson 1. How attackers think",
            contentType: "TEXT",
            content: "Attackers choose the easiest target, not the most valuable one. They automate attacks and rely on reused passwords, outdated software and urgent-sounding messages that make people act without thinking."
          },
          {
            title: "Lesson 2. Phishing and social engineering",
            contentType: "TEXT",
            content: "Phishing messages imitate a bank, a delivery service or a colleague and push you to click a link or share a code. Warning signs are a sense of urgency, an unexpected request, a mismatched sender address and a link that does not lead to the official domain."
          },
          {
            title: "Lesson 3. Passwords and password managers",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/passwords-and-managers"
          },
        ],
        test: {
          title: "Test 1. Everyday security",
          questions: [
            {
              text: "What is the safest way to handle many different passwords?",
              allowMultiple: false,
              answers: [
                { text: "Use a password manager with unique passwords", isCorrect: true },
                { text: "Reuse one strong password everywhere", isCorrect: false },
                { text: "Write them in a public document", isCorrect: false },
              ]
            },
            {
              text: "Which message is most likely phishing?",
              allowMultiple: false,
              answers: [
                { text: "An urgent email asking you to confirm your bank login through a link", isCorrect: true },
                { text: "A calendar invite from a colleague you were just talking to", isCorrect: false },
                { text: "A receipt for a purchase you just made on the official site", isCorrect: false },
              ]
            },
            {
              text: "Which of these reduce the risk of account takeover?",
              allowMultiple: true,
              answers: [
                { text: "Two-factor authentication", isCorrect: true },
                { text: "Unique passwords", isCorrect: true },
                { text: "Sharing your verification code with support chat", isCorrect: false },
              ]
            },
          ]
        }
      },
      {
        title: "Module 2. Protecting devices and data",
        lessons: [
          {
            title: "Lesson 4. Two-factor authentication",
            contentType: "TEXT",
            content: "Two-factor authentication asks for something you know, your password, and something you have, such as a code from an app. Even if your password leaks, an attacker without the second factor cannot log in. Authenticator apps are safer than text messages."
          },
          {
            title: "Lesson 5. Updates, backups and public Wi-Fi",
            contentType: "TEXT",
            content: "Software updates close known vulnerabilities, so install them promptly. Keep a backup in a second place so a lost device or ransomware does not erase your work. On public Wi-Fi avoid sensitive logins or use a trusted VPN."
          },
          {
            title: "Lesson 6. Your personal security checklist",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=LPZh9BOjkQs"
          },
        ],
      },
    ]
  },
  {
    id: "course-ux-ui",
    title: "UX/UI Design Fundamentals",
    shortDescription: "Understand users, structure interfaces and design screens that are clear and accessible.",
    fullDescription: "Good design starts with understanding people, not with colors. In this course you will learn how designers research users, map their journeys and turn insights into wireframes and polished interfaces. You will practice layout, typography, color and accessibility, and finish with a small portfolio project reviewed against real usability principles.",
    categoryName: "Professional Development",
    instructorId: "instructor-sofia",
    level: "BEGINNER",
    durationHours: 20,
    price: 1400,
    isPublished: true,
    learningOutcomes: [
      "Explain the difference between UX and UI",
      "Plan a user journey and create wireframes",
      "Apply hierarchy, spacing and typography consistently",
      "Check a design for contrast and accessibility",
    ],
    modules: [
      {
        title: "Module 1. Thinking like a designer",
        lessons: [
          {
            title: "Lesson 1. UX versus UI",
            contentType: "TEXT",
            content: "UX is the whole experience of using a product: whether people can reach their goal easily. UI is the visual layer people touch, such as buttons, text and color. A beautiful interface cannot fix a confusing flow, so UX decisions come first."
          },
          {
            title: "Lesson 2. Researching users",
            contentType: "TEXT",
            content: "Interviews and observation reveal what people really do, which often differs from what they say. Summarize findings as user needs and pain points, and write them down before drawing any screen."
          },
          {
            title: "Lesson 3. User journeys and wireframes",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/ux-journeys-wireframes"
          },
        ],
        test: {
          title: "Test 1. UX foundations",
          questions: [
            {
              text: "What does UX describe?",
              allowMultiple: false,
              answers: [
                { text: "The whole experience of reaching a goal with a product", isCorrect: true },
                { text: "Only the color palette", isCorrect: false },
                { text: "Only the code behind the screen", isCorrect: false },
              ]
            },
            {
              text: "When should user research happen?",
              allowMultiple: false,
              answers: [
                { text: "Before drawing the screens", isCorrect: true },
                { text: "After the product is released only", isCorrect: false },
                { text: "Never, designers just know", isCorrect: false },
              ]
            },
            {
              text: "Which of these are part of a user journey map?",
              allowMultiple: true,
              answers: [
                { text: "The user's goal", isCorrect: true },
                { text: "Steps and touchpoints", isCorrect: true },
                { text: "The server hosting bill", isCorrect: false },
              ]
            },
          ]
        }
      },
      {
        title: "Module 2. Designing the interface",
        lessons: [
          {
            title: "Lesson 4. Hierarchy, spacing and typography",
            contentType: "TEXT",
            content: "Hierarchy tells people what to read first using size, weight and position. Consistent spacing groups related items and separates the rest. Limit yourself to one or two typefaces and a clear type scale so pages feel calm and readable."
          },
          {
            title: "Lesson 5. Color and accessibility",
            contentType: "TEXT",
            content: "Text must have enough contrast with its background, at least 4.5 to 1 for normal text. Never use color as the only way to show a state, and make sure every interactive element can be reached and used with a keyboard."
          },
          {
            title: "Lesson 6. Design review in practice",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=iG9CE55wbtY"
          },
        ],
      },
    ]
  },
  {
    id: "course-public-speaking",
    title: "Public Speaking and Presentations",
    shortDescription: "Structure your message, manage nerves and present with confidence to any audience.",
    fullDescription: "Speaking well is a skill that can be trained. This course gives you a simple structure for any talk, techniques to calm nerves and practical rules for slides that support instead of distract. You will rehearse short presentations, receive a checklist for feedback and learn how to handle questions without losing your composure.",
    categoryName: "Personal Development",
    instructorId: "instructor-sofia",
    level: "BEGINNER",
    durationHours: 9,
    price: 800,
    isPublished: true,
    learningOutcomes: [
      "Structure a talk with a clear opening and key message",
      "Manage nervousness before and during a talk",
      "Design slides that support what you say",
      "Answer difficult questions calmly",
    ],
    modules: [
      {
        title: "Module 1. Preparing your talk",
        lessons: [
          {
            title: "Lesson 1. Start with the audience",
            contentType: "TEXT",
            content: "Before you write anything, decide who will listen, what they already know and what you want them to do afterwards. A talk built around one clear message is easier to remember than one that tries to cover everything."
          },
          {
            title: "Lesson 2. A simple structure",
            contentType: "TEXT",
            content: "Use three parts: an opening that earns attention, three main points with examples and a closing that repeats the key message and asks for an action. Examples and short stories make abstract points concrete."
          },
          {
            title: "Lesson 3. Slides that help",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/slides-that-help"
          },
        ],
        test: {
          title: "Test 1. Preparing a talk",
          questions: [
            {
              text: "What should you decide first when preparing a talk?",
              allowMultiple: false,
              answers: [
                { text: "Who the audience is and what you want from them", isCorrect: true },
                { text: "Which font to use", isCorrect: false },
                { text: "How many slides to make", isCorrect: false },
              ]
            },
            {
              text: "Which structure works well for most talks?",
              allowMultiple: false,
              answers: [
                { text: "Opening, main points with examples, closing with a call to action", isCorrect: true },
                { text: "A long list of facts without a summary", isCorrect: false },
                { text: "Only questions from the audience", isCorrect: false },
              ]
            },
            {
              text: "Which of these make slides easier to follow?",
              allowMultiple: true,
              answers: [
                { text: "One idea per slide", isCorrect: true },
                { text: "Large, readable text", isCorrect: true },
                { text: "Reading long paragraphs aloud", isCorrect: false },
              ]
            },
          ]
        }
      },
      {
        title: "Module 2. Delivery and confidence",
        lessons: [
          {
            title: "Lesson 4. Managing nerves",
            contentType: "TEXT",
            content: "Nervousness is normal and it can be used as energy. Prepare thoroughly, rehearse out loud, breathe slowly before you start and focus on helping the audience instead of on how you look."
          },
          {
            title: "Lesson 5. Voice, pace and body language",
            contentType: "TEXT",
            content: "Speak slightly slower than in conversation and pause after key points. Stand steadily, keep open gestures and look at different people in the room one at a time."
          },
          {
            title: "Lesson 6. Handling questions",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=iG9CE55wbtY"
          },
        ],
      },
    ]
  },
  {
    id: "course-excel-business",
    title: "Excel for Business Analytics",
    shortDescription: "Clean data, build formulas and pivot tables, and present results that managers can act on.",
    fullDescription: "Excel remains the most common analytics tool in business. This course moves from reliable formulas to lookup functions, pivot tables and charts, always on realistic sales and finance datasets. You will learn to clean messy data, check your own work and present findings in a clear one-page summary.",
    categoryName: "Business",
    instructorId: "instructor-dmytro",
    level: "INTERMEDIATE",
    durationHours: 16,
    price: 1200,
    discountPrice: 900,
    isPublished: true,
    learningOutcomes: [
      "Clean and structure raw data in Excel",
      "Use XLOOKUP, SUMIFS and logical functions",
      "Summarize data with pivot tables and charts",
      "Present a clear one-page analysis for managers",
    ],
    modules: [
      {
        title: "Module 1. Formulas and clean data",
        lessons: [
          {
            title: "Lesson 1. Structuring data as a table",
            contentType: "TEXT",
            content: "Keep one record per row and one value per column, with a single header row and no merged cells. Converting a range to a table gives automatic filtering, formatting and formulas that expand when you add data."
          },
          {
            title: "Lesson 2. Logical and conditional functions",
            contentType: "TEXT",
            content: "IF returns one value when a condition is true and another when it is false. SUMIFS and COUNTIFS add or count only the rows that meet several conditions, which replaces many manual filters."
          },
          {
            title: "Lesson 3. Lookup functions",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/excel-lookup-functions"
          },
        ],
        test: {
          title: "Test 1. Formulas",
          questions: [
            {
              text: "Which function adds values only when several conditions are met?",
              allowMultiple: false,
              answers: [
                { text: "SUMIFS", isCorrect: true },
                { text: "SUM", isCorrect: false },
                { text: "COUNTA", isCorrect: false },
              ]
            },
            {
              text: "What is a good structure for raw data?",
              allowMultiple: false,
              answers: [
                { text: "One record per row, one value per column", isCorrect: true },
                { text: "Merged cells for each report section", isCorrect: false },
                { text: "Several tables on one sheet without gaps", isCorrect: false },
              ]
            },
            {
              text: "Which of these are lookup or conditional functions?",
              allowMultiple: true,
              answers: [
                { text: "XLOOKUP", isCorrect: true },
                { text: "IF", isCorrect: true },
                { text: "ROUND", isCorrect: false },
              ]
            },
          ]
        }
      },
      {
        title: "Module 2. Pivot tables and reporting",
        lessons: [
          {
            title: "Lesson 4. Pivot tables",
            contentType: "TEXT",
            content: "A pivot table summarizes thousands of rows in seconds. Drag fields into rows, columns and values to see totals by region, product or month, and refresh it when the source data changes."
          },
          {
            title: "Lesson 5. Charts that communicate",
            contentType: "TEXT",
            content: "Choose the chart for the question: lines for trends over time, bars for comparisons and tables when exact numbers matter. Remove clutter, label what matters and give every chart a title that states the finding."
          },
          {
            title: "Lesson 6. The one-page summary",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=502ILHjX9EE"
          },
        ],
      },
    ]
  },
  {
    id: "course-prompt-engineering",
    title: "Generative AI and Prompt Engineering at Work",
    shortDescription: "Use AI assistants effectively: write clear prompts, check results and protect sensitive data.",
    fullDescription: "AI assistants can save hours of routine work, but only if you ask well and verify what you get. This course teaches a repeatable way to write prompts with context, task and format, to iterate on the output and to recognize typical mistakes such as invented facts. You will also learn rules for working safely with confidential information.",
    categoryName: "Artificial Intelligence",
    instructorId: "instructor-maria",
    level: "INTERMEDIATE",
    durationHours: 12,
    price: 1800,
    isPublished: true,
    learningOutcomes: [
      "Write prompts with context, task and desired format",
      "Iterate on an answer instead of starting over",
      "Verify AI output and spot invented facts",
      "Apply safe rules for confidential data",
    ],
    modules: [
      {
        title: "Module 1. Writing effective prompts",
        lessons: [
          {
            title: "Lesson 1. How language models work in practice",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=LPZh9BOjkQs"
          },
          {
            title: "Lesson 2. Context, task and format",
            contentType: "TEXT",
            content: "A strong prompt states who the answer is for and what the situation is, describes the task precisely and defines the format, such as a table or five bullet points. Giving an example of the output you want improves the result more than adding adjectives."
          },
          {
            title: "Lesson 3. Iterating on answers",
            contentType: "TEXT",
            content: "Treat the first answer as a draft. Point out what is missing, ask for a shorter or more formal version, or ask the assistant to explain its reasoning. Small corrections in the same conversation usually work better than rewriting the whole prompt."
          },
        ],
        test: {
          title: "Test 1. Prompting",
          questions: [
            {
              text: "Which prompt part defines how the answer should look?",
              allowMultiple: false,
              answers: [
                { text: "The output format", isCorrect: true },
                { text: "The politeness phrase", isCorrect: false },
                { text: "The date of the request", isCorrect: false },
              ]
            },
            {
              text: "What should you do with a first AI answer?",
              allowMultiple: false,
              answers: [
                { text: "Treat it as a draft and refine it", isCorrect: true },
                { text: "Publish it unchanged", isCorrect: false },
                { text: "Delete the conversation", isCorrect: false },
              ]
            },
            {
              text: "Which of these improve the quality of a prompt?",
              allowMultiple: true,
              answers: [
                { text: "Giving context about the audience", isCorrect: true },
                { text: "Showing an example of the desired output", isCorrect: true },
                { text: "Asking for 'something good' without details", isCorrect: false },
              ]
            },
          ]
        }
      },
      {
        title: "Module 2. Reliability and safety",
        lessons: [
          {
            title: "Lesson 4. Checking results",
            contentType: "TEXT",
            content: "Language models can produce confident statements that are wrong. Check numbers, names and quotations against a reliable source, and ask the assistant to list its assumptions so you know what to verify."
          },
          {
            title: "Lesson 5. Confidential data",
            contentType: "TEXT",
            content: "Never paste passwords, personal data of clients or unpublished company documents into a public tool. Anonymize the example or use an approved internal service, and follow your organization's policy."
          },
          {
            title: "Lesson 6. Building a prompt library",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/generative-ai-prompt-library"
          },
        ],
      },
    ]
  },
  {
    id: "course-teach-online",
    title: "Teaching Online: Tools and Practice",
    shortDescription: "Plan, run and assess engaging online lessons with simple free tools.",
    fullDescription: "Online teaching needs different habits from a classroom. This course shows how to structure a session, keep attention on a screen and choose simple tools for video, collaboration and assessment. You will design a short lesson, test it with a peer and learn how to give feedback that keeps learners motivated.",
    categoryName: "Education",
    instructorId: "instructor-maria",
    level: "BEGINNER",
    durationHours: 11,
    price: 0,
    isPublished: true,
    learningOutcomes: [
      "Structure an online session with clear activities",
      "Choose free tools for video, whiteboards and quizzes",
      "Keep learners engaged and active",
      "Give short, useful feedback online",
    ],
    modules: [
      {
        title: "Module 1. Planning an online lesson",
        lessons: [
          {
            title: "Lesson 1. What changes online",
            contentType: "VIDEO",
            content: "https://www.youtube.com/watch?v=iG9CE55wbtY"
          },
          {
            title: "Lesson 2. Structuring a session",
            contentType: "TEXT",
            content: "Plan sessions in blocks of about ten minutes and change the activity between blocks: explain, discuss, practice. Begin with a short warm-up question and end by asking learners to state what they will apply next."
          },
          {
            title: "Lesson 3. Choosing tools",
            contentType: "PRESENTATION",
            content: "https://slides.example.com/online-teaching-tools"
          },
        ],
        test: {
          title: "Test 1. Planning",
          questions: [
            {
              text: "How long should one uninterrupted explanation block usually be online?",
              allowMultiple: false,
              answers: [
                { text: "About ten minutes", isCorrect: true },
                { text: "Sixty minutes", isCorrect: false },
                { text: "Only one sentence", isCorrect: false },
              ]
            },
            {
              text: "What is a good way to end a session?",
              allowMultiple: false,
              answers: [
                { text: "Ask learners what they will apply next", isCorrect: true },
                { text: "End abruptly when time is over", isCorrect: false },
                { text: "Send a long text without a summary", isCorrect: false },
              ]
            },
            {
              text: "Which of these keep learners engaged?",
              allowMultiple: true,
              answers: [
                { text: "Polls and quick questions", isCorrect: true },
                { text: "Breakout discussions", isCorrect: true },
                { text: "Reading slides aloud without interaction", isCorrect: false },
              ]
            },
          ]
        }
      },
      {
        title: "Module 2. Engagement and assessment",
        lessons: [
          {
            title: "Lesson 4. Keeping attention",
            contentType: "TEXT",
            content: "Ask a question every few minutes, use short polls and invite learners to write in the chat. Name people when you ask for answers so that everyone knows they are expected to take part."
          },
          {
            title: "Lesson 5. Assessing learning",
            contentType: "TEXT",
            content: "Use short quizzes after each block to check understanding and a small practical task at the end of the course. Clear criteria let learners judge their own work before you do."
          },
          {
            title: "Lesson 6. Feedback that motivates",
            contentType: "TEXT",
            content: "Good feedback names one thing that works, one thing to improve and a concrete next step. Give it quickly while the work is still fresh, and keep the tone respectful so learners want to continue."
          },
        ],
      },
    ]
  }
];

export const seedBlogPosts: SeedBlogPost[] = [
  {
    title: "How to Start Coding in 2024: A Complete Beginner's Guide",
    body: "The world of information technology is changing rapidly and constantly, and launching a career in IT can seem daunting to many. However, the foundational principles of entering the profession remain unchanged. Start by choosing one specific direction: frontend, backend, or mobile development. Pick just one programming language and focus exclusively on it without spreading yourself thin. Consistent practice is far more important than dry textbook theory, so aim to write at least a few lines of code every day. Build your own small mini-projects, share them proudly on your GitHub profile, and never be afraid of making mistakes—fixing them is the best way to learn.",
    category: "Career",
    isPublished: true
  },
  {
    title: "Top 5 Critical Skills Needed by a Modern Data Scientist",
    body: "The in-demand profession of a Data Scientist requires a harmonious blend of deep mathematical knowledge, strong programming skills, and a clear understanding of business processes. First, you must have an excellent command of Python and its core analytical libraries (Pandas, NumPy). Second, a solid foundation in mathematical statistics and probability theory will help you properly interpret model results. Third, the ability to work quickly and effectively with SQL is critical for independently retrieving needed data from corporate databases. The fourth equally important skill is an understanding of classical machine learning algorithms. And finally, the fifth is excellent communication skills to present your insights clearly to non-technical business leaders.",
    category: "Data Science",
    isPublished: true
  },
  {
    title: "Why Learning English Is Vital for Developers",
    body: "English is the undisputed lingua franca of the global IT industry. All the latest and highest-quality technical documentation, cutting-edge developer articles, and nearly all solutions on Stack Overflow are published in English. Knowing the language instantly opens access to the global job market and allows you to work seamlessly with clients worldwide. Moreover, the syntax of most modern programming languages is entirely based on English words, making writing code far more intuitive for those fluent in the language. Invest time and effort into learning English every day, and this investment is guaranteed to pay off many times over in your professional career.",
    category: "English Language",
    isPublished: true
  },
  {
    title: "How to Manage Time and Tasks Effectively While Working Remotely",
    body: "Remote work offers employees immense personal freedom, but at the same time, it demands an exceptionally high level of daily self-discipline. Without a fixed office schedule, it is very easy to blur the fine line between work and personal life. Be sure to set up a dedicated, comfortable workspace at home where you won't get distracted by household chores. Establish clear start and end hours for your workday and stick to them consistently. Actively use the Pomodoro Technique to maintain deep focus on complex tasks, and always take physical stretch breaks. Don't forget to step outside daily and connect with real people away from your computer screen.",
    category: "Personal Development",
    isPublished: true
  },
  {
    title: "Key Secrets to Acing a Tough Technical Interview (Draft)",
    body: "Thorough preparation for any technical interview is a distinct, specialized skill for a developer. Unfortunately, it is not enough to simply know your technology well; you must also be able to present your knowledge confidently to strangers in high-pressure situations. In this in-depth article, we will examine the most common and tricky questions frequently asked by recruiters and technical interviewers. We will also discuss how to handle live-coding sessions and why it is crucial to always think out loud when solving an unfamiliar algorithmic problem on the whiteboard. Finally, we will cover the essential questions you must ask the interviewer at the end of the meeting to make sure the company is the right fit for you.",
    category: "Professional Development",
    isPublished: false
  }
];

// Фото з макета Aster V2 (public/images/aster). Курси без власного фото отримують знімок за темою.
const IMG = (name: string) => `/images/aster/${name}.jpg`;

export const COURSE_IMAGES: Record<string, string> = {
  "demo-course-python": IMG("course-python"),
  "course-js-advanced": IMG("course-digital-skills"),
  "course-ai-intro": IMG("course-ai"),
  "course-ds-pandas": IMG("course-data"),
  "course-business-strategy": IMG("course-business"),
  "course-marketing-basics": IMG("course-design"),
  "course-english-it": IMG("course-storytelling"),
  "course-personal-growth": IMG("course-notebook"),
  "course-management-agile": IMG("course-remote-learning"),
  "course-teaching-methods": IMG("study-together"),
  "course-career-dev": IMG("course-remote-learning"),
  "course-react-native": IMG("course-digital-skills"),
  "course-sql-analytics": IMG("course-data"),
  "course-git-github": IMG("course-python"),
  "course-cybersecurity": IMG("course-ai"),
  "course-ux-ui": IMG("course-design"),
  "course-public-speaking": IMG("course-storytelling"),
  "course-excel-business": IMG("course-business"),
  "course-prompt-engineering": IMG("course-ai"),
  "course-teach-online": IMG("study-together"),
};

export const INSTRUCTOR_PHOTOS: Record<string, string> = {
  "demo-instructor": IMG("instructor-olena"),
  "instructor-maria": IMG("instructor-maya"),
  "instructor-sofia": IMG("instructor-sofia"),
};

export const STUDENT_AVATAR = IMG("avatar-emma");
