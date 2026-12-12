// One script for all level pages (a1.html ... c1.html). The page says which level it is
// with <body data-level="a2">. Lessons are written as "English title|عنوان عربي". Edit freely.
const DATA = {
  a1: {
    grammar: ["Personal pronouns|الضمائر الشخصية","The verb sein (to be)|الفعل sein (يكون)","Regular verbs in the present tense|الأفعال المنتظمة في المضارع","The verb haben (to have)|الفعل haben (يملك)","Nouns and gender: der, die, das|الأسماء وأجناسها: der وdie وdas","Plural of nouns|جمع الأسماء","Negation: nicht and kein|النفي: nicht وkein","Word order in simple sentences|ترتيب الكلمات في الجملة البسيطة","Asking questions with W-words|الأسئلة بأدوات الاستفهام","The accusative case: first steps|حالة المفعول به (Akkusativ): الخطوات الأولى"],
    listening: ["Greetings and goodbyes|التحيات والوداع","Numbers from 0 to 20|الأعداد من 0 إلى 20","Introducing yourself|التعريف بالنفس","Countries and languages|الدول واللغات","Family members|أفراد العائلة","Days, months and dates|الأيام والشهور والتواريخ","Telling the time|قول الوقت","Food and drinks|الطعام والمشروبات","Shopping and prices|التسوق والأسعار","Daily routine|الروتين اليومي"],
    conversation: ["Meeting someone for the first time|لقاء شخص لأول مرة","Spelling your name|تهجئة اسمك","Talking about your family|الحديث عن عائلتك","Ordering in a café|الطلب في مقهى","Asking for directions|السؤال عن الاتجاهات","At the supermarket|في السوبرماركت","Making an appointment|تحديد موعد","Talking about hobbies|الحديث عن الهوايات","Describing your home|وصف منزلك","A short phone call|مكالمة هاتفية قصيرة"]
  },
  a2: {
    grammar: ["The perfect tense with haben|الماضي التام (Perfekt) مع haben","The perfect tense with sein|الماضي التام (Perfekt) مع sein","Modal verbs: können, müssen, wollen|الأفعال المساعدة: können وmüssen وwollen","Separable verbs|الأفعال المنفصلة","The dative case|حالة الجر (Dativ)","Prepositions with accusative and dative|حروف الجر مع Akkusativ وDativ","Possessive articles|أدوات الملكية","Comparative and superlative|المقارنة والتفضيل","Subordinate clauses with weil and dass|الجمل الفرعية بـ weil وdass","Reflexive verbs|الأفعال الانعكاسية"],
    listening: ["At the doctor’s|عند الطبيب","Travelling by train|السفر بالقطار","Weather and seasons|الطقس والفصول","Clothes and shopping|الملابس والتسوق","Living in a city|العيش في المدينة","Hobbies and free time|الهوايات ووقت الفراغ","At the restaurant|في المطعم","Holidays and travel plans|العطل وخطط السفر","Work and professions|العمل والمهن","Health and the body|الصحة والجسم"],
    conversation: ["Making a phone call|إجراء مكالمة هاتفية","Booking a hotel room|حجز غرفة في فندق","Buying a train ticket|شراء تذكرة قطار","Describing your day|وصف يومك","Inviting a friend|دعوة صديق","Talking about the past|الحديث عن الماضي","Going to the doctor|الذهاب إلى الطبيب","Asking for help in the city|طلب المساعدة في المدينة","Talking about the weather|الحديث عن الطقس","Planning a weekend|التخطيط لعطلة نهاية الأسبوع"]
  },
  b1: {
    grammar: ["The simple past (Präteritum)|الماضي البسيط (Präteritum)","Subordinate clauses: wenn, als, ob|الجمل الفرعية: wenn وals وob","Relative clauses|الجمل الموصولة","The passive voice (present)|المبني للمجهول (المضارع)","Konjunktiv II: wishes and advice|Konjunktiv II: التمني والنصيحة","The infinitive with zu|المصدر مع zu","Adjective endings|نهايات الصفات","The future with werden|المستقبل بـ werden","Connectors: obwohl, deshalb, trotzdem|أدوات الربط: obwohl وdeshalb وtrotzdem","Verbs with prepositions|أفعال مع حروف الجر"],
    listening: ["Job interviews|مقابلات العمل","Studying at university|الدراسة في الجامعة","Environment and recycling|البيئة وإعادة التدوير","Media and the internet|الإعلام والإنترنت","Moving house|الانتقال إلى منزل جديد","News and current events|الأخبار والأحداث الجارية","Culture and traditions|الثقافة والتقاليد","Relationships and friendship|العلاقات والصداقة","Public transport and traffic|النقل العام والمرور","Customer service|خدمة العملاء"],
    conversation: ["Applying for a job|التقدم لوظيفة","Giving your opinion|إبداء الرأي","Making a complaint|تقديم شكوى","Giving advice|تقديم النصيحة","Talking about plans and dreams|الحديث عن الخطط والأحلام","Discussing a film or a book|مناقشة فيلم أو كتاب","Renting a flat|استئجار شقة","Agreeing and disagreeing|الموافقة والمعارضة","Telling a story|رواية قصة","Leaving a voice message|ترك رسالة صوتية"]
  },
  b2: {
    grammar: ["The passive with modal verbs|المبني للمجهول مع الأفعال المساعدة","Konjunktiv I: reported speech|Konjunktiv I: الكلام المنقول","The genitive case and its prepositions|حالة الإضافة (Genitiv) وحروفها","Participial constructions|التراكيب بالمشتقات (Partizipialkonstruktionen)","Nominalisation|تحويل الأفعال إلى أسماء (Nominalisierung)","Complex connectors: indem, sodass, damit|أدوات ربط معقدة: indem وsodass وdamit","Konjunktiv II in the past|Konjunktiv II في الماضي","Extended attributes|الصفات الموسّعة","Word order in complex sentences|ترتيب الكلمات في الجمل المعقدة","Fixed verb-noun expressions|التعابير الفعلية الثابتة (Funktionsverbgefüge)"],
    listening: ["Radio news|نشرة أخبار إذاعية","A university lecture|محاضرة جامعية","Debates on technology|نقاشات حول التكنولوجيا","Economy and working life|الاقتصاد والحياة المهنية","Health and lifestyle|الصحة وأسلوب الحياة","Interviews with experts|مقابلات مع خبراء","Podcasts about culture|بودكاست عن الثقافة","Politics and society|السياسة والمجتمع","Science and research|العلوم والبحث","Travel reports|تقارير السفر"],
    conversation: ["Presenting a topic|عرض موضوع","Taking part in a discussion|المشاركة في نقاش","Negotiating|التفاوض","Arguing for and against|الحجج المؤيدة والمعارضة","Describing a graph|وصف رسم بياني","Leading a work meeting|إدارة اجتماع عمل","Giving a short talk|إلقاء كلمة قصيرة","Summarising a text aloud|تلخيص نص شفهيًا","Phone calls at work|مكالمات العمل","Expressing doubt and certainty|التعبير عن الشك واليقين"]
  },
  c1: {
    grammar: ["Advanced uses of the Konjunktiv|الاستعمال المتقدم لـ Konjunktiv","Nominal style in formal writing|الأسلوب الاسمي في الكتابة الرسمية","Modal particles|الأدوات الدلالية (Modalpartikeln)","Complex participial phrases|العبارات المعقدة بالمشتقات","Idioms and proverbs|التعابير الاصطلاحية والأمثال","Stylistic variation|التنويع الأسلوبي","Subtle connectors|أدوات الربط الدقيقة","Alternatives to the passive|بدائل المبني للمجهول","Register: formal and informal|المستويات اللغوية: الرسمي وغير الرسمي","Punctuation and sentence structure|علامات الترقيم وبنية الجملة"],
    listening: ["Academic lectures|محاضرات أكاديمية","Political debates|مناظرات سياسية","Literature and reviews|الأدب والمراجعات","Documentaries|الأفلام الوثائقية","Business meetings|اجتماعات الأعمال","Dialects and regional speech|اللهجات والكلام الإقليمي","Satire and humour|السخرية والفكاهة","Legal and official texts read aloud|نصوص قانونية ورسمية مقروءة","Radio interviews|مقابلات إذاعية","Long-form podcasts|بودكاست طويل"],
    conversation: ["Debating a social issue|مناقشة قضية اجتماعية","Presenting research|عرض بحث","Negotiating a contract|التفاوض على عقد","Giving a keynote speech|إلقاء كلمة رئيسية","Handling difficult conversations|إدارة المحادثات الصعبة","Persuading an audience|إقناع الجمهور","Talking about abstract ideas|الحديث عن أفكار مجردة","Interviews for academic posts|مقابلات للمناصب الأكاديمية","Humour and irony in conversation|الفكاهة والسخرية في الحوار","A roundtable discussion|حوار مائدة مستديرة"]
  }
};

const DESC = {
  a1: ["Beginner", "مبتدئ"], a2: ["Elementary", "أساسي"], b1: ["Intermediate", "متوسط"],
  b2: ["Upper intermediate", "فوق المتوسط"], c1: ["Advanced", "متقدم"]
};
const LV = document.body.dataset.level;
const SECTIONS = ["grammar", "listening", "conversation"];

window.PAGE_TEXT = {
  en: {
    title: LV.toUpperCase() + " " + DESC[LV][0] + " – DeutschPfad",
    back: "← All levels",
    intro: "30 lessons in three sections: grammar, listening and conversation. Vocabulary is built into the listening and conversation lessons.",
    tab_grammar: "Grammar", tab_listening: "Listening", tab_conversation: "Conversation"
  },
  ar: {
    title: LV.toUpperCase() + " " + DESC[LV][1] + " – DeutschPfad",
    back: "→ كل المستويات",
    intro: "30 درسًا في ثلاثة أقسام: القواعد والاستماع والمحادثة. والمفردات مدمجة في دروس الاستماع والمحادثة.",
    tab_grammar: "القواعد", tab_listening: "الاستماع", tab_conversation: "المحادثة"
  }
};

let current = SECTIONS.indexOf(location.hash.slice(1)) >= 0 ? location.hash.slice(1) : "grammar";

function render() {
  const lang = document.documentElement.lang === "ar" ? "ar" : "en";
  const t = window.PAGE_TEXT[lang], idx = lang === "ar" ? 1 : 0;

  const tabs = document.getElementById("tabs");
  tabs.innerHTML = "";
  SECTIONS.forEach(sec => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", sec === current);
    b.textContent = t["tab_" + sec] + " (" + DATA[LV][sec].length + ")";
    b.onclick = () => { current = sec; render(); };
    tabs.appendChild(b);
  });

  const list = document.getElementById("list");
  list.innerHTML = "";
  DATA[LV][current].forEach((lesson, i) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = "../lessons/" + LV + "-" + current + "-" + (i + 1) + ".html";
    const num = document.createElement("span");
    num.className = "num";
    num.textContent = String(i + 1).padStart(2, "0");
    const title = document.createElement("span");
    title.textContent = lesson.split("|")[idx];
    a.append(num, title);
    li.appendChild(a);
    list.appendChild(li);
  });
}

window.onLang = render;
render();
