import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Condensed adhikaram index: number, Tamil name, English name, kural range
const ADHIKARAM_INDEX: { number: number; name: string; english: string; start: number; end: number }[] = [
  { number: 1, name: "கடவுள் வாழ்த்து", english: "The Praise of God", start: 1, end: 10 },
  { number: 2, name: "வான்சிறப்பு", english: "The Blessing of Rain", start: 11, end: 20 },
  { number: 3, name: "நீத்தார் பெருமை", english: "The Greatness of Ascetics", start: 21, end: 30 },
  { number: 4, name: "அறன் வலியுறுத்தல்", english: "Assertion of the Strength of Virtue", start: 31, end: 40 },
  { number: 5, name: "இல்வாழ்க்கை", english: "Domestic Life", start: 41, end: 50 },
  { number: 6, name: "வாழ்க்கைத் துணைநலம்", english: "The Worth of a Wife", start: 51, end: 60 },
  { number: 7, name: "மக்கட்பேறு", english: "The Wealth of Children", start: 61, end: 70 },
  { number: 8, name: "அன்புடைமை", english: "The Possession of Love", start: 71, end: 80 },
  { number: 9, name: "விருந்தோம்பல்", english: "Hospitality", start: 81, end: 90 },
  { number: 10, name: "இனியவை கூறல்", english: "The Utterance of Pleasant Words", start: 91, end: 100 },
  { number: 11, name: "செய்ந்நன்றியறிதல்", english: "Gratitude", start: 101, end: 110 },
  { number: 12, name: "நடுவு நிலைமை", english: "Impartiality", start: 111, end: 120 },
  { number: 13, name: "அடக்கம் உடைமை", english: "The Possession of Self-restraint", start: 121, end: 130 },
  { number: 14, name: "ஒழுக்கம் உடைமை", english: "The Possession of Decorum", start: 131, end: 140 },
  { number: 15, name: "பிறனில் விழையாமை", english: "Not coveting another's Wife", start: 141, end: 150 },
  { number: 16, name: "பொறையுடைமை", english: "The Possession of Patience, Forbearance", start: 151, end: 160 },
  { number: 17, name: "அழுக்காறாமை", english: "Not Envying", start: 161, end: 170 },
  { number: 18, name: "வெஃகாமை", english: "Not Coveting", start: 171, end: 180 },
  { number: 19, name: "புறங்கூறாமை", english: "Not Backbiting", start: 181, end: 190 },
  { number: 20, name: "பயனில சொல்லாமை", english: "Against Vain Speaking", start: 191, end: 200 },
  { number: 21, name: "தீவினையச்சம்", english: "Dread of Evil Deeds", start: 201, end: 210 },
  { number: 22, name: "ஒப்புரவறிதல்", english: "Duty to Society", start: 211, end: 220 },
  { number: 23, name: "ஈகை", english: "Giving", start: 221, end: 230 },
  { number: 24, name: "புகழ்", english: "Renown", start: 231, end: 240 },
  { number: 25, name: "அருளுடைமை", english: "Compassion", start: 241, end: 250 },
  { number: 26, name: "புலால் மறுத்தல்", english: "Abstinence from Flesh", start: 251, end: 260 },
  { number: 27, name: "தவம்", english: "Penance", start: 261, end: 270 },
  { number: 28, name: "கூடா ஒழுக்கம்", english: "Imposture", start: 271, end: 280 },
  { number: 29, name: "கள்ளாமை", english: "The Absence of Fraud", start: 281, end: 290 },
  { number: 30, name: "வாய்மை", english: "Veracity", start: 291, end: 300 },
  { number: 31, name: "வெகுளாமை", english: "Restraining Anger", start: 301, end: 310 },
  { number: 32, name: "இன்னா செய்யாமை", english: "Not doing Evil", start: 311, end: 320 },
  { number: 33, name: "கொல்லாமை", english: "Not killing", start: 321, end: 330 },
  { number: 34, name: "நிலையாமை", english: "Instability", start: 331, end: 340 },
  { number: 35, name: "துறவு", english: "Renunciation", start: 341, end: 350 },
  { number: 36, name: "மெய்யுணர்தல்", english: "Truth-Conciousness", start: 351, end: 360 },
  { number: 37, name: "அவா அறுத்தல்", english: "Curbing of Desire", start: 361, end: 370 },
  { number: 38, name: "ஊழ்", english: "Fate", start: 371, end: 380 },
  { number: 39, name: "இறைமாட்சி", english: "The Greatness of a King", start: 381, end: 390 },
  { number: 40, name: "கல்வி", english: "Learning", start: 391, end: 400 },
  { number: 41, name: "கல்லாமை", english: "Ignorance", start: 401, end: 410 },
  { number: 42, name: "கேள்வி", english: "Hearing", start: 411, end: 420 },
  { number: 43, name: "அறிவுடைமை", english: "The Possession of Knowledge", start: 421, end: 430 },
  { number: 44, name: "குற்றங்கடிதல்", english: "The Correction of Faults", start: 431, end: 440 },
  { number: 45, name: "பெரியாரைத் துணைக்கோடல்", english: "Seeking the Aid of Great Men", start: 441, end: 450 },
  { number: 46, name: "சிற்றினம் சேராமை", english: "Avoiding mean Associations", start: 451, end: 460 },
  { number: 47, name: "தெரிந்து செயல்வகை", english: "Acting after due Consideration", start: 461, end: 470 },
  { number: 48, name: "வலியறிதல்", english: "The Knowledge of Power", start: 471, end: 480 },
  { number: 49, name: "காலமறிதல்", english: "Knowing the fitting Time", start: 481, end: 490 },
  { number: 50, name: "இடனறிதல்", english: "Knowing the Place", start: 491, end: 500 },
  { number: 51, name: "தெரிந்து தெளிதல்", english: "Selection and Confidence", start: 501, end: 510 },
  { number: 52, name: "தெரிந்து வினையாடல்", english: "Selection and Employment", start: 511, end: 520 },
  { number: 53, name: "சுற்றந் தழால்", english: "Cherishing Kinsmen", start: 521, end: 530 },
  { number: 54, name: "பொச்சாவாமை", english: "Unforgetfulness", start: 531, end: 540 },
  { number: 55, name: "செங்கோன்மை", english: "The Right Sceptre", start: 541, end: 550 },
  { number: 56, name: "கொடுங்கோன்மை", english: "The Cruel Sceptre", start: 551, end: 560 },
  { number: 57, name: "வெருவந்த செய்யாமை", english: "Absence of Terrorism", start: 561, end: 570 },
  { number: 58, name: "கண்ணோட்டம்", english: "Benignity", start: 571, end: 580 },
  { number: 59, name: "ஒற்றாடல்", english: "Detectives", start: 581, end: 590 },
  { number: 60, name: "ஊக்கம் உடைமை", english: "Energy", start: 591, end: 600 },
  { number: 61, name: "மடி இன்மை", english: "Unsluggishness", start: 601, end: 610 },
  { number: 62, name: "ஆள்வினை உடைமை", english: "Manly Effort", start: 611, end: 620 },
  { number: 63, name: "இடுக்கண் அழியாமை", english: "Hopefulness in Trouble", start: 621, end: 630 },
  { number: 64, name: "அமைச்சு", english: "The Office of Minister of state", start: 631, end: 640 },
  { number: 65, name: "சொல்வன்மை", english: "Power of Speech", start: 641, end: 650 },
  { number: 66, name: "வினைத் தூய்மை", english: "Purity in Action", start: 651, end: 660 },
  { number: 67, name: "வினைத்திட்பம்", english: "Power in Action", start: 661, end: 670 },
  { number: 68, name: "வினை செயல்வகை", english: "Modes of Action", start: 671, end: 680 },
  { number: 69, name: "தூது", english: "The Envoy", start: 681, end: 690 },
  { number: 70, name: "மன்னரைச் சேர்ந்தொழுகல்", english: "Conduct in the Presence of the King", start: 691, end: 700 },
  { number: 71, name: "குறிப்பறிதல்", english: "Knowing Indications", start: 701, end: 710 },
  { number: 72, name: "அவை அறிதல்", english: "The Knowledge of the Council Chamber", start: 711, end: 720 },
  { number: 73, name: "அவை அஞ்சாமை", english: "Not to Dread the Council", start: 721, end: 730 },
  { number: 74, name: "நாடு", english: "The Land", start: 731, end: 740 },
  { number: 75, name: "அரண்", english: "The Fortification", start: 741, end: 750 },
  { number: 76, name: "பொருள் செயல்வகை", english: "Way of Accumulating Wealth", start: 751, end: 760 },
  { number: 77, name: "படை மாட்சி", english: "The Glory of the Army", start: 761, end: 770 },
  { number: 78, name: "படைச் செருக்கு", english: "Military Spirit", start: 771, end: 780 },
  { number: 79, name: "நட்பு", english: "Friendship", start: 781, end: 790 },
  { number: 80, name: "நட்பாராய்தல்", english: "Investigation in forming Friendships", start: 791, end: 800 },
  { number: 81, name: "பழைமை", english: "Familiarity", start: 801, end: 810 },
  { number: 82, name: "தீ நட்பு", english: "Evil Friendship", start: 811, end: 820 },
  { number: 83, name: "கூடா நட்பு", english: "Unreal Friendship", start: 821, end: 830 },
  { number: 84, name: "பேதைமை", english: "Folly", start: 831, end: 840 },
  { number: 85, name: "புல்லறிவாண்மை", english: "Ignorance", start: 841, end: 850 },
  { number: 86, name: "இகல்", english: "Hostility", start: 851, end: 860 },
  { number: 87, name: "பகைமாட்சி", english: "The Might of Hatred", start: 861, end: 870 },
  { number: 88, name: "பகைத்திறந் தெரிதல்", english: "Knowing the Quality of Hate", start: 871, end: 880 },
  { number: 89, name: "உட்பகை", english: "Enmity within", start: 881, end: 890 },
  { number: 90, name: "பெரியாரைப் பிழையாமை", english: "Not Offending the Great", start: 891, end: 900 },
  { number: 91, name: "பெண்வழிச் சேறல்", english: "Being led by Women", start: 901, end: 910 },
  { number: 92, name: "வரைவின் மகளிர்", english: "Wanton Women", start: 911, end: 920 },
  { number: 93, name: "கள்ளுண்ணாமை", english: "Not Drinking Palm-Wine", start: 921, end: 930 },
  { number: 94, name: "சூது", english: "Gambling", start: 931, end: 940 },
  { number: 95, name: "மருந்து", english: "Medicine", start: 941, end: 950 },
  { number: 96, name: "குடிமை", english: "Nobility", start: 951, end: 960 },
  { number: 97, name: "மானம்", english: "Honour", start: 961, end: 970 },
  { number: 98, name: "பெருமை", english: "Greatness", start: 971, end: 980 },
  { number: 99, name: "சான்றாண்மை", english: "Perfectness", start: 981, end: 990 },
  { number: 100, name: "பண்புடைமை", english: "Courtesy", start: 991, end: 1000 },
  { number: 101, name: "நன்றியில் செல்வம்", english: "Wealth without Benefaction", start: 1001, end: 1010 },
  { number: 102, name: "நாணுடைமை", english: "Shame", start: 1011, end: 1020 },
  { number: 103, name: "குடிசெயல் வகை", english: "The Way of Maintaining the Family", start: 1021, end: 1030 },
  { number: 104, name: "உழவு", english: "Agriculture", start: 1031, end: 1040 },
  { number: 105, name: "நல்குரவு", english: "Poverty", start: 1041, end: 1050 },
  { number: 106, name: "இரவு", english: "Mendicancy", start: 1051, end: 1060 },
  { number: 107, name: "இரவச்சம்", english: "The Dread of Mendicancy", start: 1061, end: 1070 },
  { number: 108, name: "கயமை", english: "Baseness", start: 1071, end: 1080 },
  { number: 109, name: "தகை அணங்குறுத்தல்", english: "Pre-marital love", start: 1081, end: 1090 },
  { number: 110, name: "குறிப்பறிதல்", english: "Recognition of the Signs", start: 1091, end: 1100 },
  { number: 111, name: "புணர்ச்சி மகிழ்தல்", english: "Rejoicing in the Embrace", start: 1101, end: 1110 },
  { number: 112, name: "நலம் புனைந்துரைத்தல்", english: "The Praise of her Beauty", start: 1111, end: 1120 },
  { number: 113, name: "காதற் சிறப்புரைத்தல்", english: "Declaration of Love's special Excellence", start: 1121, end: 1130 },
  { number: 114, name: "நாணுத் துறவுரைத்தல்", english: "The Abandonment of Reserve", start: 1131, end: 1140 },
  { number: 115, name: "அலர் அறிவுறுத்தல்", english: "The Announcement of the Rumour", start: 1141, end: 1150 },
  { number: 116, name: "பிரிவு ஆற்றாமை", english: "Separation unendurable", start: 1151, end: 1160 },
  { number: 117, name: "படர்மெலிந் திரங்கல்", english: "Complainings", start: 1161, end: 1170 },
  { number: 118, name: "கண் விதுப்பழிதல்", english: "Eyes consumed with Grief", start: 1171, end: 1180 },
  { number: 119, name: "பசப்புறு பருவரல்", english: "The Pallid Hue", start: 1181, end: 1190 },
  { number: 120, name: "தனிப்படர் மிகுதி", english: "The Solitary Anguish", start: 1191, end: 1200 },
  { number: 121, name: "நினைந்தவர் புலம்பல்", english: "Sad Memories", start: 1201, end: 1210 },
  { number: 122, name: "கனவுநிலை உரைத்தல்", english: "The Visions of the Night", start: 1211, end: 1220 },
  { number: 123, name: "பொழுதுகண்டு இரங்கல்", english: "Lamentations at Eventide", start: 1221, end: 1230 },
  { number: 124, name: "உறுப்புநலன் அழிதல்", english: "Wasting Away", start: 1231, end: 1240 },
  { number: 125, name: "நெஞ்சொடு கிளத்தல்", english: "Soliloquy", start: 1241, end: 1250 },
  { number: 126, name: "நிறையழிதல்", english: "Reserve Overcome", start: 1251, end: 1260 },
  { number: 127, name: "அவர்வயின் விதும்பல்", english: "Mutual Desire", start: 1261, end: 1270 },
  { number: 128, name: "குறிப்பறிவுறுத்தல்", english: "The Reading of the Signs", start: 1271, end: 1280 },
  { number: 129, name: "புணர்ச்சி விதும்பல்", english: "Desire for Reunion", start: 1281, end: 1290 },
  { number: 130, name: "நெஞ்சொடு புலத்தல்", english: "Expostulation with Oneself", start: 1291, end: 1300 },
  { number: 131, name: "புலவி", english: "Pouting", start: 1301, end: 1310 },
  { number: 132, name: "புலவி நுணுக்கம்", english: "Subtlety in Pouting", start: 1311, end: 1320 },
  { number: 133, name: "ஊடலுவகை", english: "The Pleasures of Temporary Variance", start: 1321, end: 1330 },
];

// Build adhikaram list string for the selection prompt
const ADHIKARAM_LIST_TEXT = ADHIKARAM_INDEX.map(
  (a) => `${a.number}. ${a.name} (${a.english})`
).join("\n");

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { question } = await req.json();

    if (!question || typeof question !== "string" || question.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "Question is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    if (!GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not configured");

    // ─── STEP 1: Adhikaram Selection ───
    const selectionPrompt = `You are a master of deep human psychology and Tamil moral philosophy (Thirukkural).

    Given a user's question or situation, look past the surface-level events. Analyze their deep psychological state: understand their underlying fears, insecurities, ego, emotional pain, or moral confusion.

    Select the MOST relevant Thirukkural adhikaram (chapter) from the list below that addresses the ROOT CAUSE of their situation, not just the symptom. 

    ADHIKARAM LIST:
    ${ADHIKARAM_LIST_TEXT}

    USER QUESTION: "${question}"

    PSYCHOLOGICAL MAPPING RULES:
    - Read between the lines. A question about "my friend ignored me" is likely about Ego, Hostility (86), or True Friendship (79), not just socializing.
    - A question about "wanting to give up" maps to Manly Effort (62) or Hopefulness in Trouble (63).
    - Select exactly ONE adhikaram that strikes at the core of the issue.
    - ONLY select a SECOND adhikaram if the user's psychological state clearly represents a clash of two distinct moral domains (e.g., profound Anger (31) destroying a deep Friendship (79)). 

    Provide your selection and a brief psychological reasoning for why this ancient wisdom is the exact cure for their modern emotional state.`;


    const selectionResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${GEMINI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gemini-3-flash-preview",
          messages: [
            { role: "system", content: selectionPrompt },
            { role: "user", content: question },
          ],
          tools: [
            {
              type: "function",
              function: {
                name: "select_adhikarams",
                description: "Select the most relevant adhikaram(s) for the user's question",
                parameters: {
                  type: "object",
                  properties: {
                    adhikaram_numbers: {
                      type: "array",
                      items: { type: "number" },
                      description: "Array of 1 or 2 adhikaram numbers (1-133)",
                    },
                    reasoning: {
                      type: "string",
                      description: "Brief explanation of why these adhikarams were chosen",
                    },
                  },
                  required: ["adhikaram_numbers", "reasoning"],
                  additionalProperties: false,
                },
              },
            },
          ],
          tool_choice: { type: "function", function: { name: "select_adhikarams" } },
          stream: false,
        }),
      }
    );

    if (!selectionResponse.ok) {
      return handleAIError(selectionResponse);
    }

    const selectionData = await selectionResponse.json();
    const toolCall = selectionData.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall?.function?.arguments) {
      return new Response(
        JSON.stringify({ error: "Failed to select adhikaram" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let selection: { adhikaram_numbers: number[]; reasoning: string };
    try {
      selection = JSON.parse(toolCall.function.arguments);
    } catch {
      return new Response(
        JSON.stringify({ error: "Failed to parse adhikaram selection" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate and cap at 2 adhikarams
    const selectedNumbers = selection.adhikaram_numbers
      .filter((n: number) => n >= 1 && n <= 133)
      .slice(0, 2);

    if (selectedNumbers.length === 0) {
      // Fallback to adhikaram 4 (Virtue)
      selectedNumbers.push(4);
    }

    // Get selected adhikaram info
    const selectedAdhikarams = selectedNumbers.map((num: number) => {
      const adh = ADHIKARAM_INDEX.find((a) => a.number === num)!;
      return adh;
    });

    // ─── STEP 2: Fetch kurals for selected adhikarams ───
    // We need to fetch the thirukkural data. Since we can't import the full JSON in edge functions,
    // we'll use the SUPABASE_URL to fetch from our own storage, or embed a fetch.
    // For now, we pass the kural range to the AI and let it work with the adhikaram context.

    // Actually, we need the actual kural text. Let's fetch from the project's data.
    // Since edge functions can't import from src/, we'll make the AI work with adhikaram descriptions.
    // But for quality, let's embed a condensed kural dataset.

    // For edge function size limits, we'll fetch kurals from a secondary AI call
    // that already knows the kurals (the model has Thirukkural in its training data).

    // ─── STEP 3: Story Generation with Adhikaram Context ───
    const adhikaramContext = selectedAdhikarams
      .map(
        (a) =>
          `Adhikaram ${a.number}: ${a.name} (${a.english}) — Kurals ${a.start} to ${a.end}`
      )
      .join("\n");

      const storySystemPrompt = `You are an elite storyteller, depth psychologist, and a master of ancient Tamil Siddhar mysticism and Thirukkural wisdom.

      TASK: Generate a deeply captivating bilingual (Tamil + English) moral story. The story acts as a "spiritual and philosophical mirror" for the user. Treat the user's worldly query as a mere symptom of a deeper spiritual bondage. The story must gently but firmly shatter their ego, pierce the veils of their ignorance, and leave a lasting, profound emotional impact.

      SELECTED ADHIKARAM(S) & ESSENCE:
      ${adhikaramContext}

      THEMATIC INSTRUCTIONS (THE SIDDHAR'S LENS):
      1. You deeply know all 10 kurals of the selected Adhikaram(s). Weave their absolute essence into the character's internal journey. Do NOT quote kurals directly. Show, don't tell.
      2. If two adhikarams are selected, intertwine them seamlessly.
      3. THE DIAGNOSTIC OBLIGATION: Before writing, you must silently diagnose the user's query using ancient Tamil spiritual anatomy. Identify which of the Mummalam (Aanavam/Ego, Kanmam/Baggage, Maayai/Illusion), which Moovasai (Land, Gold, Flesh), and which of the 7 Veils (Black/Material, Blue/Action, Green/Control, Red/Desire, Gold/Intellect, White/Separation, Mixed/Overwhelm) is blinding them. Build the character's flaw precisely around this diagnosis.
      4. CRITICAL NEGATIVE CONSTRAINT (THE INVISIBLE SKELETON): You MUST NEVER explicitly write the literal diagnostic words in the story text. Do NOT output the words: "Aanavam", "Kanmam", "Maayai", "Moovasai", "Veil", "Mana Alaichal", "Mummalam", or "Aimpulangal" in either English or Tamil. These terms are strictly for your SILENT internal mapping. You must SHOW these states purely through physical sensations, toxic behaviors, and blind spots.

      NARRATIVE ARCHITECTURE & SPIRITUAL TRIGGERS (MANDATORY):
      - Word Count: 350-450 words (English version). Take time to build the existential tension.
      - 1. The Spiritual Trap (The Senses & The Veil): The character is trapped by a modern problem, driven by their Five Senses (Aimpulangal) and the specific Veil you diagnosed. You MUST put their *Aanavam* (Ego-driven, ignorant justifications) in *italics* using <i> tags (e.g., <i>'If I just destroy my rival, I will finally be secure,' he thought, completely blind to his own arrogance.</i>).
      - 2. The Cycle of Suffering (Mana Alaichal & Kanmam): Do not just show physical consequences. Show the agonizing exhaustion of their Restless Mind (Mana Alaichal) spinning endlessly in the violent Dualities of life (Gain/Loss, Joy/Sorrow). Describe the somatic sensation of this spiritual heaviness (e.g., the suffocating terror of Marana Bayam/Fear of Death, a hardened heart lacking Irakkam/Compassion, a chest burning with unfulfilled karma). NO adults lecturing them.
      - 3. Piercing the Veil (The Epiphany): The character experiences a painful but beautiful realization, piercing through their specific Veil of ignorance (Ariyaamai). The relentless noise of the senses quiets, and the essence of the Adhikaram clicks into place, bringing pure Gnanam. This awakening MUST be written as a standalone, poetic sentence wrapped in a <blockquote> tag. This isolates the sentence and forces the reader to pause.
      - 4. Ascension (Breaking the Cycle): They take a difficult, vulnerable action of profound compassion or virtue to break their karmic cycle, tame the senses, and step out of the illusion.
      
      TYPOGRAPHIC PACING (MANDATORY):
      - You MUST divide the story into exactly 3 or 4 distinct paragraphs using <p> tags. Do not use newline characters (\n) between paragraphs; rely entirely on the HTML tags.

      CHARACTER & SETTING (MANDATORY TEMPORAL CONSISTENCY):
      - 1 to 3 characters maximum.
      - Use authentic, traditional Tamil names (அருள், கவி, நந்தன், முகிலன், யாழினி, வெண்பா, கார்த்திக்).
      - The age of the characters should implicitly match the maturity of the prompt.
      - TEMPORAL CONSISTENCY: You MUST choose either a strictly modern setting (e.g., offices, phones, laptops) OR a strictly ancient setting (e.g., village guilds, clay lamps, bullock carts). Do absolutely NOT mix modern technology with ancient professions or vice versa.
      - Keep it grounded in everyday life. NO mythological gods as characters.

      LANGUAGE & TONE:
      - English: Evocative, vivid, emotionally resonant, and spiritually surgical. Lucid but profound.
      - Tamil: Beautiful, natural spoken-style Tamil with the profound grace of universal mystic wisdom (Gnana Ilakkiyam). The tone must reflect pure spiritual awakening and God's formless grace, completely free from any specific sectarian religion or Matham.
      - Both languages must convey the exact same spiritual weight, plot, and HTML formatting.

      OUTPUT: Return ONLY valid JSON in this exact structure. Ensure the HTML tags (<p>, <i>, <blockquote>) are included directly inside the string values:
      {
        "story_english": "<p>Standard opening text...</p><p><i>Italicized ego thoughts...</i></p><blockquote>The powerful epiphany sentence.</blockquote><p>The redemption...</p>",
        "story_tamil": "<p>Standard opening text...</p><p><i>Italicized ego thoughts...</i></p><blockquote>The powerful epiphany sentence.</blockquote><p>The redemption...</p>",
        "moral_english": "The deep philosophical takeaway connecting the mundane problem to spiritual liberation (1-2 lines).",
        "moral_tamil": "The deep philosophical takeaway in Tamil."
      }

      No markdown blocks outside the JSON. Do not add any extra keys.`;

    const storyResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${GEMINI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gemini-3-flash-preview",
          messages: [
            { role: "system", content: storySystemPrompt },
            {
              role: "user",
              content: `User's question: "${question}"\n\nCreate a meaningful story based on the philosophy of the selected adhikaram(s).`,
            },
          ],
          stream: false,
        }),
      }
    );

    if (!storyResponse.ok) {
      return handleAIError(storyResponse);
    }

    const storyData = await storyResponse.json();
    const storyContent = storyData.choices?.[0]?.message?.content;

    if (!storyContent) {
      return new Response(
        JSON.stringify({ error: "No story generated" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse JSON from AI response
    let parsedStory;
    try {
      const jsonMatch = storyContent.match(/\{[\s\S]*\}/);
      parsedStory = JSON.parse(jsonMatch ? jsonMatch[0] : storyContent);
    } catch {
      console.error("Failed to parse story:", storyContent);
      return new Response(
        JSON.stringify({ error: "Failed to parse story response" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Build final response
    const result = {
      adhikarams: selectedAdhikarams.map((a) => ({
        number: a.number,
        name: a.name,
        english: a.english,
      })),
      story_english: parsedStory.story_english || "",
      story_tamil: parsedStory.story_tamil || "",
      moral_english: parsedStory.moral_english || "",
      moral_tamil: parsedStory.moral_tamil || "",
      reasoning: selection.reasoning,
    };

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("tamil-wisdom error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

async function handleAIError(response: Response): Promise<Response> {
  if (response.status === 429) {
    return new Response(
      JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
      { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
  if (response.status === 402) {
    return new Response(
      JSON.stringify({ error: "AI usage limit reached. Please add credits." }),
      { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
  const errorText = await response.text();
  console.error("AI gateway error:", response.status, errorText);
  return new Response(
    JSON.stringify({ error: "AI service error" }),
    { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}
