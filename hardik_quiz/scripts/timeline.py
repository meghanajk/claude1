"""Edit decision list for Hardik_Pandya_Quiz_Final.mp4, built from the voice-over analysis
(per-phrase Whisper large-v3 transcription + energy-based speech segmentation).
All times below are positions in the uploaded voice-over (seconds); LEAD is added for video."""
import json
LEAD, VO_LEN, TAIL = 0.30, 142.94, 0.90
# spoken: "హలో క్రికెట్ లవర్స్ ... ఈ ఐదు ప్రశ్నలతో నిరూపించుకోండి" 0.01-5.73
#         "నిజమైన హార్దిక్ ఫ్యాన్ అయితే 5కి 5 సమాధానాలు చెప్పాల్సిందే" 6.05-9.72
#         "మరి చూద్దాం మీరు ఎంత పెద్ద హార్దిక్ ఫ్యానో" 10.18-12.46
hook1, hook2 = 0.0, 6.05
Q = [  # scene = "N-వ ప్రశ్న" spoken; opts = onset of each spoken letter; cd = spoken 5,4,3,2,1
       # cd_end = end of each number; reveal = onset of "సరైన సమాధానం ..."
  dict(start=12.85, opts=[18.83, 20.11, 21.33, 22.76],
       cd=[26.34, 27.37, 28.33, 29.25, 30.24], cd_end=[26.72, 27.79, 28.71, 29.64, 30.57], reveal=30.96),
  dict(start=34.04, opts=[39.68, 40.82, 42.13, 43.39],
       cd=[46.39, 47.28, 48.24, 49.11, 50.09], cd_end=[46.68, 47.64, 48.57, 49.49, 50.43], reveal=50.85),
  dict(start=53.64, opts=[58.50, 59.66, 60.93, 62.19],
       cd=[65.06, 65.99, 66.99, 67.95, 68.96], cd_end=[65.36, 66.41, 67.32, 68.33, 69.27], reveal=69.79),
  dict(start=72.54, opts=[81.00, 82.34, 83.94, 85.20],
       cd=[89.95, 90.74, 91.65, 92.61, 93.58], cd_end=[90.31, 91.29, 92.18, 93.11, 93.98], reveal=94.45),
  dict(start=98.59, opts=[104.53, 105.83, 107.19, 108.46],
       cd=[112.56, 113.36, 114.34, 115.40, 116.43], cd_end=[112.96, 113.93, 114.96, 115.90, 116.79], reveal=117.25),
]
# "ఇప్పుడు మీ స్కోర్ చూసుకోండి" 120.93; grade lines 0–1:122.52 2:125.43 3:128.33 4:131.32 5:134.17
score = dict(start=120.93, sub=121.40, rows=[122.52, 125.43, 128.33, 131.32, 134.17])
# "అయితే నువ్వే అసలైన హార్దిక్ పాండ్యా ఫ్యాన్" 135.68; "... కామెంట్ చేయండి" 138.57; "... ఫాలో అవ్వండి" 140.50
final = dict(start=135.68, cta=138.57, follow=140.50)

L = lambda x: round(x + LEAD, 3)
scenes = [dict(id="hook1", start=0.0), dict(id="hook2", start=L(hook2))]
qs = []
for i, q in enumerate(Q):
    d = {k: (L(v) if isinstance(v, float) else [L(x) for x in v]) for k, v in q.items()}
    d["id"] = f"q{i}"; scenes.append(d); qs.append(d)
scenes.append(dict(id="score", start=L(score["start"]), sub=L(score["sub"]), rows=[L(x) for x in score["rows"]]))
scenes.append(dict(id="final", start=L(final["start"]), cta=L(final["cta"]), follow=L(final["follow"])))
total = round(LEAD + VO_LEN + TAIL, 3)
json.dump(dict(lead=LEAD, total=total, scenes=scenes, questions=qs), open("timeline.json", "w"), indent=1)
for s in scenes: print(f"{s['start']:8.2f}  {s['id']}")
print("total", total)
