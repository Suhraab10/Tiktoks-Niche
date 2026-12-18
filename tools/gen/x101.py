SFX = loop("rt", "birds", 0, T["ende"], 0.03, "0.1", "0.5") + loop("wa", "water", 0, T["ende"], 0.015, "0.1", "0.5") + [
  one("pp", "pop", T["auch"], 0.05, 0.5), one("sw", "swing", T["hebt"], 0.04, 0.8), one("sl", "slowmo", T["faellt"] - 0.2, 0.04, 0.8), one("sp", "splash", T["faellt"] + 0.4, 0.06, 1.0), one("tk", "think", T["s2"] + 0.3, 0.04, 1.2),
  one("hu", "huh", T["knie3"], 0.04, 0.8), one("dg", "ding", T["knoechel"], 0.04, 0.6), one("dg2", "ding", T["echte"], 0.04, 0.6), one("ck", "clock", T["stundenlang"], 0.04, 1.0), one("sh", "shiver", T["kalten"], 0.04, 1.0),
  one("co", "coins", T["spartrick"], 0.04, 0.8), one("fi", "fire", T["waerme7"], 0.03, 1.2), one("sl2", "slide", T["ziehen"], 0.04, 0.8), one("sh2", "shiver", T["kaelter"], 0.04, 1.0), one("gs", "gasp", T["toten"], 0.04, 0.8),
  one("hu2", "huh", T["stehen11"], 0.04, 0.8), one("bo", "bonk", T["umgekippt"], 0.05, 0.6), one("ck2", "click", T["rastet"], 0.05, 0.5), one("ck3", "click", T["klappstuhl"], 0.05, 0.5), one("sp2", "sparkle", T["krebse"], 0.04, 1.0),
  one("tr", "trombone", T["garnelen"] + 0.5, 0.04, 1.5),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.035, 0.6) for k, c in enumerate(CUTS)]]
