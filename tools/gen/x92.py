SFX = loop("rt", "night", 0, T["ende"], 0.03, "0.1", "0.5") + loop("md", "musicdark", 0, T["ende"], 0.02, "0.5", "1.0") + [
  one("dr", "creak", 0.2, 0.05, 1.0), one("st", "steps", T["tanzen0"], 0.04, 1.5), one("wh", "whispers", T["musik"], 0.03, 1.5), one("cl", "clock", T["nacht"], 0.04, 1.5), one("bl", "bell", T["morgen"], 0.03, 1.5),
  one("sh", "shiver", T["aufhoeren"], 0.04, 1.2), one("st2", "steps", T["dutzende"], 0.04, 2.0), one("wm", "whimper", T["bluten"], 0.04, 1.2), one("sc", "screams", T["hilfe"], 0.025, 1.5), one("cr", "crowd", T["hundert"], 0.03, 2.0),
  one("ri", "riser", T["verrueckter"], 0.04, 1.2), one("fi", "fire", T["heiss"], 0.03, 1.2), one("ha", "thud", T["buehne"], 0.05, 0.6), one("mu", "music", T["musiker"], 0.03, 3.0), one("sw", "swell", T["schlimmer"], 0.03, 1.2),
  one("co", "collapse", T["zusammen"], 0.04, 1.0), one("pa", "paper", T["zwei"], 0.04, 0.8), one("dr2", "drone", T["mutterkorn"], 0.03, 1.5), one("bz", "buzzer", T["wenige"], 0.04, 0.6), one("hb", "heartbeat", T["angst"], 0.04, 2.0),
  one("gr", "growl", T["fluch"], 0.03, 1.2), one("cr2", "creak", T["kopf"], 0.04, 1.0), one("wh2", "whispers", T["massen"], 0.03, 2.0), one("bl2", "bell", T["kapelle"], 0.03, 2.0), one("wi", "wind", T["wochen"], 0.03, 2.0),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.035, 0.6) for k, c in enumerate(CUTS)]]
