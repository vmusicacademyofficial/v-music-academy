/* Add approved titles here. Page previews and PDFs live in books/<id>/. */
const VMA_BOOKS = [
  {
    "id": "theory",
    "title": "Music Theory Essentials",
    "subtitle": "A beginner’s guide to the language of music",
    "category": "Music Theory",
    "level": "Beginners",
    "color": "#164477",
    "accent": "#8ADAFB",
    "tint": "#E8F4FF",
    "label": "FOUNDATION SERIES · VOL. 01",
    "art": "staff",
    "topics": [
      "Notes",
      "Rhythm",
      "Pitch"
    ],
    "description": "Start reading and understanding music, one step at a time.",
    "lesson": "The building blocks of music",
    "sections": [
      [
        "Pitch and rhythm",
        "Pitch tells us how high or low a sound is. Rhythm is the pattern of long and short sounds and silences. A steady beat helps us organise rhythm."
      ],
      [
        "Note values in simple time",
        "A semibreve (whole note) equals four crotchet beats. A minim (half note) equals two. A crotchet (quarter note) equals one. A quaver (eighth note) equals half a crotchet beat."
      ],
      [
        "The musical staff",
        "A staff has five lines and four spaces. A clef tells us the pitch names of those lines and spaces."
      ]
    ],
    "questions": [
      "How many crotchets equal one minim?",
      "How many quavers equal one crotchet?",
      "What does a clef tell us?"
    ],
    "answers": [
      "Two.",
      "Two.",
      "The pitch names of the staff lines and spaces."
    ],
    "pdf": "books/theory/sample.pdf",
    "pages": [
      "books/theory/page-1.webp",
      "books/theory/page-2.webp",
      "books/theory/page-3.webp"
    ]
  },
  {
    "id": "notation",
    "title": "Mastering Musical Notation",
    "subtitle": "Learn to read notes with confidence",
    "category": "Music Theory",
    "level": "Grades 6–8",
    "color": "#176C65",
    "accent": "#B1ECDC",
    "tint": "#E6F8F2",
    "label": "FOUNDATION SERIES · VOL. 02",
    "art": "notation",
    "topics": [
      "Clefs",
      "Staves",
      "Ledger lines"
    ],
    "description": "Explore treble and bass clefs, note names and ledger lines.",
    "lesson": "Reading the two clefs",
    "sections": [
      [
        "Treble clef",
        "From bottom to top, the five lines are E, G, B, D, F. The spaces are F, A, C, E."
      ],
      [
        "Bass clef",
        "From bottom to top, the five lines are G, B, D, F, A. The spaces are A, C, E, G."
      ],
      [
        "Ledger lines",
        "Ledger lines extend the staff above or below its usual range. Middle C sits on the first ledger line below the treble staff or above the bass staff."
      ]
    ],
    "questions": [
      "Name the second line of the treble staff.",
      "Name the third space of the bass staff.",
      "Where is middle C in treble clef?"
    ],
    "answers": [
      "G.",
      "E.",
      "On the first ledger line below the staff."
    ],
    "pdf": "books/notation/sample.pdf",
    "pages": [
      "books/notation/page-1.webp",
      "books/notation/page-2.webp",
      "books/notation/page-3.webp"
    ]
  },
  {
    "id": "piano",
    "title": "The Beginner’s Piano Guide",
    "subtitle": "A practical first step at the keyboard",
    "category": "Practical Music",
    "level": "Beginners",
    "color": "#4B397B",
    "accent": "#E0D3FF",
    "tint": "#F1EBFF",
    "label": "PRACTICAL SERIES · VOL. 01",
    "art": "keys",
    "topics": [
      "Keyboard",
      "Fingering",
      "Practice"
    ],
    "description": "Learn keyboard geography, finger numbers and a simple practice routine.",
    "lesson": "Finding your way around the keyboard",
    "sections": [
      [
        "Find C",
        "The black keys repeat in groups of two and three. C is the white key immediately to the left of each group of two black keys."
      ],
      [
        "Finger numbers",
        "In either hand, the thumb is 1, index finger 2, middle finger 3, ring finger 4, and little finger 5."
      ],
      [
        "First five notes",
        "With the right hand, place fingers 1 to 5 over C, D, E, F and G. Play each note slowly, keeping your wrist relaxed. Reverse the order when descending."
      ]
    ],
    "questions": [
      "Which finger is numbered 3?",
      "Where is C relative to two black keys?",
      "What finger plays G in the right-hand five-note exercise?"
    ],
    "answers": [
      "The middle finger.",
      "Immediately to their left.",
      "Finger 5 (little finger)."
    ],
    "pdf": "books/piano/sample.pdf",
    "pages": [
      "books/piano/page-1.webp",
      "books/piano/page-2.webp",
      "books/piano/page-3.webp"
    ]
  },
  {
    "id": "revision",
    "title": "Western Music Revision",
    "subtitle": "Practice questions for G.C.E. O/L learners",
    "category": "Exam Materials",
    "level": "O/L revision",
    "color": "#9A502D",
    "accent": "#FFE0A5",
    "tint": "#FFF2E1",
    "label": "REVISION SERIES · SAMPLE",
    "art": "exam",
    "topics": [
      "Intervals",
      "Triads",
      "Time signatures"
    ],
    "description": "Review core theory concepts through short practice questions.",
    "lesson": "Reviewing core theory",
    "sections": [
      [
        "Intervals",
        "An interval is the distance between two pitches. Count both the starting and ending letter names to identify its number: C to E is a third."
      ],
      [
        "Major and minor triads",
        "A major triad contains a root, major third and perfect fifth. A minor triad contains a root, minor third and perfect fifth. C major is C–E–G; C minor is C–E flat–G."
      ],
      [
        "Time signatures",
        "In 3/4, there are three crotchet beats per bar. In 4/4, there are four crotchet beats per bar."
      ]
    ],
    "questions": [
      "What is the interval number from D to G?",
      "Write the notes of C minor triad.",
      "How many crotchet beats are in a bar of 3/4?"
    ],
    "answers": [
      "A fourth.",
      "C, E flat, G.",
      "Three."
    ],
    "pdf": "books/revision/sample.pdf",
    "pages": [
      "books/revision/page-1.webp",
      "books/revision/page-2.webp",
      "books/revision/page-3.webp"
    ]
  },
  {
    "id": "teacher",
    "title": "The Music Teacher’s Toolkit",
    "subtitle": "Classroom ideas for active music learning",
    "category": "Teacher Resources",
    "level": "Teachers",
    "color": "#245875",
    "accent": "#BDDDFA",
    "tint": "#E5F4FB",
    "label": "TEACHER SERIES · VOL. 01",
    "art": "teacher",
    "topics": [
      "Lesson planning",
      "Activities",
      "Assessment"
    ],
    "description": "Ready-to-adapt ideas for engaging, practical music lessons.",
    "lesson": "Teaching through listening and movement",
    "sections": [
      [
        "Set the scene",
        "Ask students to clap along to a steady beat. Vary the tempo while maintaining a clear pulse."
      ],
      [
        "Explore and practise",
        "In pairs, students create a four-beat rhythm using claps and rests. Each pair performs while the class maintains a steady beat."
      ],
      [
        "Assess and reflect",
        "Ask the class to identify where the rests occur. Invite students to repeat the rhythm and explain what helped them stay together."
      ]
    ],
    "questions": [
      "How would you help a student who loses the beat?",
      "How could you adapt this activity for a large class?",
      "What evidence would show that students understood rests?"
    ],
    "answers": [
      "Model a slower pulse and practise together.",
      "Use small groups and rotate performances.",
      "They leave the correct silence while maintaining the pulse."
    ],
    "pdf": "books/teacher/sample.pdf",
    "pages": [
      "books/teacher/page-1.webp",
      "books/teacher/page-2.webp",
      "books/teacher/page-3.webp"
    ]
  },
  {
    "id": "rhythm",
    "title": "Rhythm & Time",
    "subtitle": "Clap, count and explore musical metre",
    "category": "Practical Music",
    "level": "Grades 6–9",
    "color": "#8B3F60",
    "accent": "#FFD1DF",
    "tint": "#FCEBF2",
    "label": "PRACTICAL SERIES · VOL. 02",
    "art": "rhythm",
    "topics": [
      "Beat",
      "Metre",
      "Clapping"
    ],
    "description": "Develop a steady beat with easy rhythm and metre exercises.",
    "lesson": "Simple duple and triple time",
    "sections": [
      [
        "Beat and metre",
        "The beat is a steady pulse. Metre groups beats into recurring patterns, often with a stronger first beat."
      ],
      [
        "Simple duple time",
        "In 2/4, each bar has two crotchet beats. Count ONE, two. Each beat can divide into two quavers."
      ],
      [
        "Simple triple time",
        "In 3/4, each bar has three crotchet beats. Count ONE, two, three. Each beat can divide into two quavers."
      ]
    ],
    "questions": [
      "How many crotchet beats are in 2/4?",
      "What is the usual strong beat in a bar of 3/4?",
      "How many quavers fit into a crotchet beat?"
    ],
    "answers": [
      "Two.",
      "Beat one.",
      "Two."
    ],
    "pdf": "books/rhythm/sample.pdf",
    "pages": [
      "books/rhythm/page-1.webp",
      "books/rhythm/page-2.webp",
      "books/rhythm/page-3.webp"
    ]
  }
];
