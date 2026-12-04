export type Question = {
  image: string;
  questionEn: string;
  questionTe: string;
  answerEn: string;
  answerTe: string;
  explainEn: string;
  explainTe: string;
};

export const QUESTIONS: Question[] = [
  {
    image: 'images/01-duck-rabbit.png',
    questionEn: 'DUCK OR RABBIT?',
    questionTe: 'బాతా? కుందేలునా?',
    answerEn: 'BOTH!',
    answerTe: 'రెండూ!',
    explainEn: 'One image. Two different interpretations.',
    explainTe: 'ఒకే చిత్రం... రెండు రకాలుగా కనిపిస్తుంది!',
  },
  {
    image: 'images/02-muller-lyer.png',
    questionEn: 'WHICH LINE IS LONGER?',
    questionTe: 'ఏ గీత పొడవుగా ఉంది?',
    answerEn: 'BOTH ARE EQUAL!',
    answerTe: 'రెండూ సమానమే!',
    explainEn: 'The arrow-like ends trick your perception.',
    explainTe: 'బాణం లాంటి చివరి ఆకారాలు మన కళ్లను మోసం చేస్తాయి!',
  },
  {
    image: 'images/03-penrose-triangle.png',
    questionEn: 'CAN THIS TRIANGLE EXIST?',
    questionTe: 'ఈ త్రిభుజం నిజంగా సాధ్యమేనా?',
    answerEn: 'IMPOSSIBLE OBJECT!',
    answerTe: 'అసాధ్యమైన ఆకారం!',
    explainEn: 'It looks three-dimensional, but its connections cannot form one consistent solid object.',
    explainTe: 'ఇది 3D ఆకారంలా కనిపిస్తుంది. కానీ దీని భాగాలు ఒకే నిజమైన ఘన వస్తువుగా కలవలేవు!',
  },
  {
    // An exact count of 10 could not be verified in the screenshot, so the fallback answer is used.
    image: 'images/04-hidden-faces.png',
    questionEn: 'HOW MANY FACES CAN YOU FIND?',
    questionTe: 'ఎన్ని ముఖాలను గుర్తించగలరు?',
    answerEn: 'COUNT AGAIN!',
    answerTe: 'మళ్లీ లెక్కించండి!',
    explainEn: 'Look carefully. Some faces are hidden in the branches and trunk.',
    explainTe: 'జాగ్రత్తగా చూడండి. కొన్ని ముఖాలు కొమ్మల్లో, చెట్టు కాండంలో దాగి ఉన్నాయి!',
  },
  {
    image: 'images/05-hermann-grid.png',
    questionEn: 'CAN YOU SEE GREY SPOTS?',
    questionTe: 'బూడిద రంగు చుక్కలు కనిపిస్తున్నాయా?',
    answerEn: 'NO GREY SPOTS!',
    answerTe: 'నిజమైన బూడిద రంగు చుక్కలు లేవు!',
    explainEn: 'The grey spots are an optical illusion created by how your visual system processes the grid.',
    explainTe: 'గ్రిడ్‌ను మన కంటి చూపు వ్యవస్థ ప్రాసెస్ చేసే విధానం వల్ల బూడిద చుక్కలు కనిపించినట్లు అనిపిస్తుంది!',
  },
];

export const SCORE_ROWS = [
  {score: '0–1', en: 'KEEP PRACTICING!', te: 'ఇంకా ప్రాక్టీస్ చేయాలి!'},
  {score: '2', en: 'BAD', te: 'BAD – బాగోలేదు!'},
  {score: '3', en: 'GOOD', te: 'GOOD – బాగుంది!'},
  {score: '4', en: 'GREAT', te: 'GREAT – అద్భుతం!'},
  {score: '5', en: 'EXCELLENT! 🔥', te: 'EXCELLENT – అదిరిపోయింది! 🔥'},
];
