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
            content: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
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
            content: "https://www.youtube.com/watch?v=ad79nYk2kEg"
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
            content: "https://www.youtube.com/watch?v=xV30kQf88V4"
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
            content: "https://www.youtube.com/watch?v=J9HjQ1rV_0Q"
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
            content: "https://www.youtube.com/watch?v=nU6UeU3G_iI"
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
            content: "https://www.youtube.com/watch?v=3R4Q7V48-Xk"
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
            content: "https://www.youtube.com/watch?v=hUX_B7h0Xh8"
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
            content: "https://www.youtube.com/watch?v=F3aJ2K-B8Gg"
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
            content: "https://www.youtube.com/watch?v=Q8P2uK8E-Hw"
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
            content: "https://www.youtube.com/watch?v=pwaWilO_Pig"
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
            content: "https://www.youtube.com/watch?v=Z9QbYZh1YCE"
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
            content: "https://www.youtube.com/watch?v=ndCGZnrKEG0"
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
            content: "https://www.youtube.com/watch?v=vVj_m2w1L2U"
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
            content: "https://www.youtube.com/watch?v=yGjNjcX2GZY"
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
            content: "https://www.youtube.com/watch?v=XY5Xp5hVj_A"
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
