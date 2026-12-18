SFX = loop("rt", "night", 0, T["ende"], 0.03, "0.1", "0.5") + [
  one("sw", "click", T["licht"], 0.05, 0.5), one("sp", "spider", T["spinne0"], 0.04, 1.5), one("la", "laugh", T["acht"] - 0.6, 0.03, 1.2), one("gs", "gasp", T["verschluckt"], 0.04, 0.8), one("th", "think", T["wirklich"], 0.04, 1.2),
  one("bz", "buzzer", T["nein"], 0.04, 0.6), one("ro", "roar", T["monster"], 0.03, 1.2), one("hb", "heartbeat", T["herz"], 0.04, 2.0), one("br", "breath", T["lunge"], 0.04, 1.5), one("ri", "riser", T["zahl"], 0.04, 1.2),
  one("sh", "shiver", T["vibration"], 0.04, 1.0), one("al", "alert", T["warnsignal"], 0.04, 0.8), one("wi", "wind", T["sturm"], 0.04, 1.2), one("tt", "tiptoe", T["s10"], 0.04, 1.5), one("gs2", "gasp", T["aufwachen"], 0.04, 0.8),
  one("pp", "pop", T["acht12"], 0.05, 0.5), one("pa", "paper", T["erfunden"], 0.04, 0.8), one("bz2", "buzzer", T["quelle"], 0.04, 0.6), one("gl", "glitch", T["internet"], 0.04, 0.8), one("fl", "flies", T["muecken"], 0.03, 1.5),
  one("ch", "chime", T["ruhe"], 0.04, 1.0), one("sn", "groan", T["s18"] + 0.3, 0.03, 1.2),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.035, 0.6) for k, c in enumerate(CUTS)]]
