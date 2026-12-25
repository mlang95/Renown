# Generalist Monuments, draft (Dec 22 2026, designer's version, still in progress): Moot Hill (new root, no terrain) opens two lines; each splits into two Monuments.
#   Moot Hill > Great Hall > War Hall > Bishop's Mint > Prince-Bishopric        Moot Hill > Assize Court > Star Chamber > Shire Hall > Vehmic Court
#                                     > Paymaster's Hall > Condotta House                                               > Relic Market > Pardoner's Hall
# Not in the game or in RENOWN_SHORT_PATHS. Texts use the data's own words (Envoy = Edict, Army = Force, Marines = Sellswords).
# Holding editor: "Start from… Your draft + generalist Monuments", or Import this file and merge it into a draft.
NODES = {
    "Moot Hill": {
        "group": "g_court",
        "root": True,
        "terrain": [],
        "unlock": "-",
        "innate": "Influence +2",
        "monument": False},
    "Great Hall": {
        "group": "g_commerce",
        "unlock": "Rising Industry",
        "innate": "Gold +2000; Craft +5",
        "efficient": ["Moot Hill"],
        "monument": False},
    "War Hall": {
        "group": "g_commerce",
        "unlock": "Established Prowess",
        "innate": "Faith +2 while at War; Leather (Save 7); Sword (1, 1)",
        "efficient": ["Great Hall"],
        "monument": False},
    "Bishop's Mint": {
        "group": "g_devotion",
        "unlock": "Established Piety + Established Industry",
        "innate": "Faith +1; Gold +2000",
        "efficient": ["War Hall"],
        "monument": False},
    "Prince-Bishopric": {
        "group": "g_devotion",
        "unlock": "Established Piety + Established Prowess + Established Industry",
        "innate": "Whenever you gain Faith, Gold +100 per Faith; Unlocks Sergeant for Muster",
        "efficient": ["Bishop's Mint"],
        "monument": True},
    "Paymaster's Hall": {
        "group": "g_logistics",
        "unlock": "Established Prowess + Established Industry",
        "innate": "Upkeep -4000; Supply -2000",
        "efficient": ["War Hall"],
        "monument": False},
    "Condotta House": {
        "group": "g_logistics",
        "unlock": "Established Prowess + Established Cunning + Established Industry",
        "innate": "Siege Timer -2; Unlocks Marines for Muster; Whenever you Extort 1000 or more, Gold +1000",
        "efficient": ["Paymaster's Hall"],
        "monument": True},
    "Assize Court": {
        "group": "g_secrecy",
        "unlock": "Rising Piety",
        "innate": "Influence +1; Faith +2",
        "efficient": ["Moot Hill"],
        "monument": False},
    "Star Chamber": {
        "group": "g_secrecy",
        "unlock": "Established Cunning",
        "innate": "Reach +2; Intrigue Phase: Authority -2 on one Envoy",
        "efficient": ["Assize Court"],
        "monument": False},
    "Shire Hall": {
        "group": "g_secrecy",
        "unlock": "Established Cunning + Established Piety",
        "innate": "Whenever a bordering player Supports, reduce that Support by 1; Players whose actions targeting you would cause Doubt (before modifiers) gain Doubt +1",
        "efficient": ["Star Chamber"],
        "monument": False},
    "Vehmic Court": {
        "group": "g_secrecy",
        "unlock": "Established Cunning + Established Prowess + Established Piety",
        "innate": "Each Empire Phase: each non-allied player with a lower Prowess value gains Doubt +2; Doubt from actions targeting you is reduced by 1",
        "efficient": ["Shire Hall"],
        "monument": True},
    "Relic Market": {
        "group": "g_commerce",
        "unlock": "Established Industry + Established Cunning",
        "innate": "In Spring: Extort 5000; Doubt +2; Craft +10",
        "efficient": ["Star Chamber"],
        "monument": False},
    "Pardoner's Hall": {
        "group": "g_commerce",
        "unlock": "Established Industry + Established Piety + Established Cunning",
        "innate": "In Spring: you may perform Tithe; Whenever another player gains Doubt +1 or more, Gold +200",
        "efficient": ["Relic Market"],
        "monument": True},
}
