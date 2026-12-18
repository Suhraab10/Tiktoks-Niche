SFX = loop("rt", "roomtone", 0, T["ende"], 0.03, "0.1", "0.5") + loop("md", "musicdark", 0, T["ende"], 0.015, "0.5", "1.0") + [
  one("cl", "clink", 0.3, 0.04, 0.6), one("hb", "heartbeat", T["stirbt"], 0.04, 1.5), one("dg", "ding", T["margot"], 0.04, 0.6), one("tk", "think", T["s2"] + 0.3, 0.04, 1.2), one("pp", "pop", T["s3"] + 0.3, 0.04, 0.6),
  one("st", "stamp", T["freiwillig"], 0.05, 0.5), one("wi", "wind", T["s4"], 0.03, 2.0), one("gs", "gasp", T["angst"], 0.04, 0.8), one("ri", "riser", T["gleich"], 0.04, 1.2), one("cl2", "clink", T["spargel"], 0.04, 0.6),
  one("bz", "buzzer", T["fleisch"], 0.04, 0.6), one("ck", "clock", T["warten"], 0.04, 2.0), one("ch", "chime", T["umgekippt"], 0.04, 0.8), one("hb2", "heartbreak", T["letztes"], 0.03, 1.2), one("pf", "trombone", T["blaehungen"], 0.05, 1.2),
  one("rt2", "click", T["leibarzt"], 0.04, 0.5), one("al", "alert", T["strychnin"], 0.04, 0.8), one("sq", "spider", T["ratten"], 0.03, 1.0), one("la", "laugh", T["tablette"] + 0.3, 0.03, 1.2), one("tr", "train", T["berlin"] - 0.5, 0.03, 2.0),
  one("sw", "swell", T["fuenfundneunzig"], 0.03, 1.2), one("pf2", "trombone", T["fuerze"], 0.05, 1.5),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.035, 0.6) for k, c in enumerate(CUTS)]]
