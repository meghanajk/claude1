"""Builds the video timeline from the measured speech segments of the voice-over.

analysis/speech_segments.json holds [start, end, whisper_text] for every stretch
of speech between pauses (silencedetect -40 dB / 0.15 s), each one transcribed
on its own with Whisper (medium, Telugu). Below, each segment is labelled by
its order in the narration (identified from those transcripts); every
timestamp written out is the measured segment boundary, never an estimate.

Writes timeline.json (read by quiz_sync.html and make_audio_sync.py) and
output/sync_timeline.txt.
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
segs = json.load(open(os.path.join(HERE, "analysis/speech_segments.json")))
AUDIO_END = 100.2                       # voice-over file length (s)
TAIL = 1.3                              # hold the end card after the last word


def seg(at):
    """Return the measured segment that starts within 0.05 s of `at`."""
    m = [s for s in segs if abs(s[0] - at) < 0.05]
    assert len(m) == 1, (at, m)
    return {"start": m[0][0], "end": m[0][1], "heard": m[0][2]}


# Spoken lines in narration order, keyed by measured onset. The Telugu text is
# what the voice says; "heard" in the output is the raw Whisper transcript.
HOOK = [
    (0.00, "మీరు నిజంగా TFI బానిసా?"),
    (2.27, "ఈ 5 క్యారెక్టర్ల పేర్లు చెప్పగలిగితే మీకు తిరుగులేదు!"),
    (5.88, "చూద్దాం..."),
    (6.38, "మీ సినిమా నాలెడ్జ్ ఎంత ఉందో!"),
]
# per question: intro ("Nth question"), question, prompt line, 5 numbers,
# "correct answer", answer name.  (Q3's ఐదు onset is the 43.38 segment;
# the 0.15 s blip at 43.04 has no recognisable speech.)
QUESTIONS = [
    dict(movie="Athadu", intro=8.06, question=9.71, prompt=12.69,
         count=[15.94, 16.99, 18.05, 19.02, 20.02], correct=21.03, answer=21.94, answer_text="Malli"),
    dict(movie="Magadheera", intro=22.99, question=24.49, prompt=28.42,
         count=[29.56, 30.87, 31.92, 33.02, 34.06], correct=35.13, answer=36.16, answer_text="Sher Khan"),
    dict(movie="Pokiri", intro=37.36, question=38.95, prompt=42.15,
         count=[43.38, 44.30, 45.42, 46.49, 47.53], correct=48.48, answer=49.64, answer_text="Pasupathy"),
    dict(movie="Rangasthalam", intro=50.53, question=52.10, prompt=55.40,
         count=[56.61, 57.55, 58.71, 59.84, 60.95], correct=61.94, answer=63.00, answer_text="Phanindra Bhupathi"),
    dict(movie="Arundhati", intro=64.45, question=65.75, prompt=69.56,
         count=[71.45, 72.38, 73.48, 74.66, 75.74], correct=76.69, answer=77.83, answer_text="Anwar"),
]
SCORE = dict(intro=78.50, s5=80.34, s5_label=83.50, s4=85.66, s3=87.16, s2=88.61,
             s01=90.29, s01_label=92.28)
END = dict(comment=93.71, friends=96.10)


def main():
    tl = {"audio_end": AUDIO_END, "total": round(AUDIO_END + TAIL, 3)}
    tl["hook"] = [dict(seg(t), text=x) for t, x in HOOK]
    tl["questions"] = []
    for i, q in enumerate(QUESTIONS):
        d = {"n": i + 1, "movie": q["movie"], "answer_text": q["answer_text"]}
        for k in ("intro", "question", "prompt", "correct", "answer"):
            d[k] = seg(q[k])
        d["count"] = [seg(t) for t in q["count"]]
        tl["questions"].append(d)
    tl["score"] = {k: seg(v) for k, v in SCORE.items()}
    tl["end"] = {k: seg(v) for k, v in END.items()}
    # scene boundaries (cuts happen exactly on the first spoken word of a section)
    tl["scenes"] = {
        "hook": 0.0,
        **{f"q{i+1}": q["intro"]["start"] for i, q in enumerate(tl["questions"])},
        "score": tl["score"]["intro"]["start"],
        "end": tl["end"]["comment"]["start"],
    }
    json.dump(tl, open(os.path.join(HERE, "timeline.json"), "w"), ensure_ascii=False, indent=1)
    write_txt(tl)


def fmt(t):
    m, s = divmod(t, 60)
    return f"{int(m):02d}:{s:06.3f}"


def write_txt(tl):
    L = []
    w = L.append
    w("TFI CHARACTER QUIZ – SYNC TIMELINE")
    w("Video timecode = voice-over timecode (voice starts at 00:00.000, no offset).")
    w("Boundaries measured with ffmpeg silencedetect (-40 dB, 0.15 s) and every segment")
    w("transcribed individually with Whisper medium (Telugu). Format mm:ss.mmm, 30 fps.")
    w(f"Voice-over length: {fmt(tl['audio_end'])}   Video length: {fmt(tl['total'])}")
    w("")
    w("SECTION                 AUDIO START–END          ON-SCREEN EVENT (video time)")
    w("-" * 96)

    def row(name, s, ev):
        w(f"{name:<23} {fmt(s['start'])}–{fmt(s['end'])}  {ev}")

    w("[OPENING HOOK]  scene 00:00.000")
    h = tl["hook"]
    row("Hook line 1", h[0], f"{fmt(h[0]['start'])} 'మీరు నిజంగా TFI బానిసా? 😎🔥' + screenshot montage")
    row("Hook line 2", h[1], f"{fmt(h[1]['start'])} 'ఈ 5 క్యారెక్టర్ల పేర్లు చెప్పగలిగితే మీకు తిరుగులేదు!'")
    row("Intro (చూద్దాం...)", h[2], f"{fmt(h[2]['start'])} 'చూద్దాం...' appears")
    row("Intro (నాలెడ్జ్)", h[3], f"{fmt(h[3]['start'])} 'మీ సినిమా నాలెడ్జ్ ఎంత ఉందో!' appears")
    nums = ["5", "4", "3", "2", "1"]
    for q in tl["questions"]:
        w("")
        w(f"[QUESTION {q['n']} – {q['movie'].upper()}]  cut to q{q['n']}.jpg at {fmt(q['intro']['start'])}")
        row(f"Q{q['n']} intro", q["intro"], f"{fmt(q['intro']['start'])} screenshot + 'QUESTION {q['n']}/5' + movie name")
        row(f"Q{q['n']} question", q["question"], f"{fmt(q['question']['start'])} question text + options A–D")
        row(f"Q{q['n']} 5-sec prompt", q["prompt"], "(options stay on screen)")
        for k, c in enumerate(q["count"]):
            ev = f"{fmt(c['start'])} countdown shows {nums[k]}"
            if k == 0:
                ev += " (ring starts)"
            if k == 4:
                ev += f"; ring empties at {fmt(c['end'])}"
            row(f"Q{q['n']} countdown {nums[k]}", c, ev)
        row(f"Q{q['n']} 'correct answer'", q["correct"], "(ring stays empty until the answer)")
        row(f"Q{q['n']} answer reveal", q["answer"],
            f"{fmt(q['answer']['start'])} '{q['answer_text']}' green + ✓ + 'సరైన సమాధానం!'")
    s = tl["score"]
    w("")
    w(f"[FINAL SCORE]  cut at {fmt(s['intro']['start'])}")
    row("Score intro", s["intro"], f"{fmt(s['intro']['start'])} '🏆 మీ స్కోర్ ఎంత?' + thumbnails")
    row("5 correct", s["s5"], f"{fmt(s['s5']['start'])} row '5/5'")
    row("EXCELLENT", s["s5_label"], f"{fmt(s['s5_label']['start'])} 'EXCELLENT – అదిరిపోయింది! 🔥' (green)")
    row("4 → GREAT", s["s4"], f"{fmt(s['s4']['start'])} row '4/5 GREAT – అద్భుతం!'")
    row("3 → GOOD", s["s3"], f"{fmt(s['s3']['start'])} row '3/5 GOOD – బాగుంది!'")
    row("2 → BAD", s["s2"], f"{fmt(s['s2']['start'])} row '2/5 BAD – బాగోలేదు!'")
    row("0–1", s["s01"], f"{fmt(s['s01']['start'])} row '0–1/5'")
    row("ఇంకా ప్రాక్టీస్ చేయాలి", s["s01_label"], f"{fmt(s['s01_label']['start'])} 'KEEP PRACTICING! ఇంకా ప్రాక్టీస్ చేయాలి!'")
    e = tl["end"]
    w("")
    w(f"[ENDING CTA]  cut at {fmt(e['comment']['start'])}")
    row("Comment prompt", e["comment"], f"{fmt(e['comment']['start'])} 'మీ స్కోర్ ఎంత వచ్చిందో కామెంట్ చేయండి! 👇'")
    row("Challenge friends", e["friends"], f"{fmt(e['friends']['start'])} 'మీ ఫ్రెండ్స్ ... టెస్ట్ చేయండి! 🔥', then SUBSCRIBE/FOLLOW")
    w(f"{'Video end':<23} {'':>17}  {fmt(tl['total'])} (last word ends {fmt(e['friends']['end'])}; fade out last 0.3 s)")
    w("")
    w("RAW SPEECH SEGMENTS (start–end, Whisper transcript as heard; Whisper writes Telugu speech in mixed scripts)")
    w("-" * 96)
    for a, b, txt in segs:
        w(f"{fmt(a)}–{fmt(b)}  {txt}")
    os.makedirs(os.path.join(HERE, "output"), exist_ok=True)
    open(os.path.join(HERE, "output/sync_timeline.txt"), "w").write("\n".join(L) + "\n")


if __name__ == "__main__":
    main()
